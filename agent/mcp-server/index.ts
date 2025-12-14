#!/usr/bin/env bun

import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { simpleGit, type SimpleGit } from "simple-git";

// Configuration - GITHUB_TOKEN is set via environment variable
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;

// GitHub API types
interface GitHubIssue {
  number: number;
  title: string;
  body: string | null;
  html_url: string;
  created_at: string;
}

// Create the MCP server
const server = new McpServer({
  name: "refactor-rl-mcp",
  version: "1.0.0",
});

/**
 * Tool 1: get_next_issue
 * Fetches the oldest open issue with the [RefactorRL] label from GitHub.
 * Returns the issue body containing file path and refactoring instructions.
 */
server.registerTool(
  "get_next_issue",
  {
    description: "Fetches the oldest open GitHub issue with the [RefactorRL] label. Returns the issue number, title, and body containing the file path and refactoring instructions.",
    inputSchema: {
      owner: z.string().describe("GitHub repository owner (e.g., 'octocat')"),
      repo: z.string().describe("GitHub repository name (e.g., 'my-repo')"),
    },
  },
  async ({ owner, repo }) => {

    if (!GITHUB_TOKEN) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: GITHUB_TOKEN environment variable is not set. Please set it to authenticate with GitHub API.",
          },
        ],
      };
    }

    try {
      // Fetch issues with RefactorRL label, sorted by created date (oldest first)
      const response = await fetch(
        `https://api.github.com/repos/${owner}/${repo}/issues?labels=RefactorRL&state=open&sort=created&direction=asc&per_page=1`,
        {
          headers: {
            Authorization: `Bearer ${GITHUB_TOKEN}`,
            Accept: "application/vnd.github.v3+json",
            "User-Agent": "refactor-rl-mcp-server",
          },
        }
      );

      if (!response.ok) {
        const errorText = await response.text();
        return {
          content: [
            {
              type: "text" as const,
              text: `GitHub API error: ${response.status} ${response.statusText}\n${errorText}`,
            },
          ],
        };
      }

      const issues = (await response.json()) as GitHubIssue[];

      if (issues.length === 0) {
        return {
          content: [
            {
              type: "text" as const,
              text: "No open issues found with the [RefactorRL] label. The queue is empty!",
            },
          ],
        };
      }

      const issue = issues[0];

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                issue_number: issue.number,
                title: issue.title,
                body: issue.body,
                html_url: issue.html_url,
                created_at: issue.created_at,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      return {
        content: [
          {
            type: "text" as const,
            text: `Error fetching issues: ${errorMessage}`,
          },
        ],
      };
    }
  }
);

/**
 * Tool 2: submit_work
 * Uses simple-git to stage changes, commit, push to a branch, and create a PR using gh CLI.
 */
server.registerTool(
  "submit_work",
  {
    description: "Stages all changes, commits, pushes to a new branch, and creates a pull request using the GitHub CLI. Use this after fixing the code based on the issue instructions.",
    inputSchema: {
      owner: z.string().describe("GitHub repository owner (e.g., 'octocat')"),
      repo: z.string().describe("GitHub repository name (e.g., 'my-repo')"),
      repoPath: z.string().describe("Absolute path to the local git repository"),
      branchName: z.string().describe("Name for the new branch (e.g., 'refactor-issue-42')"),
      commitMessage: z.string().describe("Commit message describing the changes"),
      prTitle: z.string().describe("Title for the pull request"),
      prBody: z.string().optional().describe("Body/description for the pull request"),
      issueNumber: z.number().optional().describe("Issue number to reference (will be closed when PR is merged)"),
    },
  },
  async ({ owner, repo, repoPath, branchName, commitMessage, prTitle, prBody, issueNumber }) => {
    if (!GITHUB_TOKEN) {
      return {
        content: [
          {
            type: "text" as const,
            text: "Error: GITHUB_TOKEN environment variable is not set. Please set it to authenticate with GitHub.",
          },
        ],
      };
    }

    try {
      const git: SimpleGit = simpleGit(repoPath);

      // Configure git remote with token-based authentication
      // This allows pushing without interactive credential prompts
      const authenticatedUrl = `https://x-access-token:${GITHUB_TOKEN}@github.com/${owner}/${repo}.git`;
      await git.remote(["set-url", "origin", authenticatedUrl]);

      // Ensure we're on the main branch and up to date
      await git.fetch("origin");

      // Create and checkout new branch
      try {
        await git.checkoutLocalBranch(branchName);
      } catch {
        // Branch might already exist, try to checkout
        await git.checkout(branchName);
      }

      // Stage all changes
      await git.add(".");

      // Commit changes
      await git.commit(commitMessage);

      // Push to remote
      try {
        await git.push("origin", branchName, ["--set-upstream"]);
      } catch (pushError) {
        const pushErrorMsg = pushError instanceof Error ? pushError.message : String(pushError);
        return {
          content: [
            {
              type: "text" as const,
              text: `Error pushing to remote: ${pushErrorMsg}\n\nMake sure your GITHUB_TOKEN has 'Contents: Read and Write' permission in addition to 'Pull requests' permission.`,
            },
          ],
        };
      }

      // Create PR using gh CLI
      let prBodyText = prBody || commitMessage;
      if (issueNumber) {
        prBodyText += `\n\nCloses #${issueNumber}`;
      }

      const ghCommand = [
        "gh", "pr", "create",
        "--title", prTitle,
        "--body", prBodyText,
        "--head", branchName
      ];

      let prUrl: string;
      try {
        const proc = Bun.spawn(ghCommand, {
          cwd: repoPath,
          env: { ...process.env, GITHUB_TOKEN: GITHUB_TOKEN || "" },
          stdout: "pipe",
          stderr: "pipe",
        });

        const output = await new Response(proc.stdout).text();
        const errorOutput = await new Response(proc.stderr).text();

        await proc.exited;

        if (proc.exitCode !== 0) {
          throw new Error(errorOutput || "gh CLI failed");
        }

        prUrl = output.trim();
      } catch (ghError) {
        const errorMessage = ghError instanceof Error ? ghError.message : String(ghError);
        return {
          content: [
            {
              type: "text" as const,
              text: `Changes pushed to branch '${branchName}', but failed to create PR via gh CLI.\nError: ${errorMessage}\n\nMake sure 'gh' CLI is installed and authenticated. You can manually create a PR at: https://github.com/${owner}/${repo}/compare/${branchName}`,
            },
          ],
        };
      }

      return {
        content: [
          {
            type: "text" as const,
            text: JSON.stringify(
              {
                success: true,
                branch: branchName,
                commit_message: commitMessage,
                pr_url: prUrl,
                issue_referenced: issueNumber || null,
              },
              null,
              2
            ),
          },
        ],
      };
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      const errorStack = error instanceof Error ? error.stack : "";
      return {
        content: [
          {
            type: "text" as const,
            text: `Error submitting work: ${errorMessage}\n\nStack: ${errorStack}`,
          },
        ],
      };
    }
  }
);

// Start the server with stdio transport
async function main(): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error("RefactorRL MCP Server running on stdio");
}

main().catch((error: Error) => {
  console.error("Fatal error:", error);
  process.exit(1);
});
