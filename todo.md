# Phase 1: Setup & Environment (Day 1)

- [x] Repository Init
- [ ] Create a new GitHub repo refactor-rl
- [x] Initialize a next.js project in a /web folder
- [x] Create a /kestra folder for flow definitions
- [x] Create a /agent folder for Cline scripts
- [ ] Vercel: Deploy the empty Next.js app to Vercel immediately (to secure the link)
- [ ] CodeRabbit: Install the CodeRabbit GitHub App on your new repo
- [ ] Kestra: Install Kestra locally using Docker (docker run -p 8080:8080 kestra/kestra)
- [ ] Oumi: Pip install oumi (pip install oumi)

# Phase 2: The Frontend (Vercel)

- [ ] UI Implementation
- [ ] Create a simple form: Inputs for Repo URL and Target Path
- [ ] Add a "Start Audit" button.
- [ ] API Connection
- [ ] Create a Next.js API route /api/audit that sends a POST request to your Kestra server (or Kestra Cloud).
- [ ] Tip: If running local Kestra, you might need ngrok to let Vercel talk to your localhost.
Phase 3: The Brain & Orchestrator (Kestra + Oumi)
[ ] Oumi Script (/kestra/analyze.py)

[ ] Write a Python script that accepts a file path.

[ ] Mock/Simple Version: Use a pre-trained LLM via Oumi to return a JSON: {"needs_refactor": true, "instruction": "Convert to TypeScript"}.

[ ] Advanced Version (If time permits): Train a small adapter using Oumi on a dataset of "Before/After" code snippets.

[ ] Kestra Flow (/kestra/audit-flow.yaml)

[ ] Task 1: git.Clone (Clones the user's repo).

[ ] Task 2: bash script to find files in the Target Path.

[ ] Task 3: Run the analyze.py script on found files.

[ ] Task 4: If condition -> check if needs_refactor is True.

[ ] Task 5: github.issues.Create -> Create an Issue titled "[RefactorRL] Fix {filename}".

Phase 4: The Agent (Cline)
[ ] MCP Tool Server

[ ] Create a simple Node.js MCP server github-tool.js.

[ ] Implement list_issues: Fetches open issues with label "RefactorRL".

[ ] Implement create_pr: Uses simple-git to push changes and gh-cli to open a PR.

[ ] The "Runner" Script

[ ] Write a shell script run-agent.sh.

[ ] It should pipe a prompt to Cline: "Check for open RefactorRL issues using the tool. If found, read the file, apply the fix requested in the issue body, and submit a PR."

Phase 5: The Loop & Polish (Final Day)
[ ] Testing

[ ] Create a dummy-legacy.js file in your repo.

[ ] Trigger the flow from the Vercel website.

[ ] Watch Kestra create the issue.

[ ] Run the Cline script and watch it fix the file.

[ ] Verify CodeRabbit comments on the PR.

[ ] Documentation

[ ] Write the README.md using the Report text above.

[ ] Crucial: Add a generic "Architecture Diagram" image (draw a simple box chart).

[ ] Demo Video

[ ] Record the screen showing the flow: Website Click -> Kestra Dashboard -> Terminal (Cline running) -> GitHub PR appearing.