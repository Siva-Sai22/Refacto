import express from "express";
import cors from "cors";

const app = express();
const PORT = Bun.env.WEBHOOK_PORT || 3001;
const WORK_DIR = Bun.env.WORK_DIR || "/home/sivasai/Cooking/test";

// Middleware
app.use(cors());
app.use(express.json());

let isProcessing = false;
let currentTask = null;

// Colors for console output
const colors = {
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  red: "\x1b[31m",
  cyan: "\x1b[36m",
  reset: "\x1b[0m",
};

function log(message, color = "reset") {
  const timestamp = new Date().toISOString();
  console.log(`${colors[color]}[${timestamp}] ${message}${colors.reset}`);
}

async function runCline(owner_repo) {
  if (isProcessing) {
    throw new Error("Already processing a task");
  }

  isProcessing = true;
  currentTask = { owner_repo, startedAt: new Date().toISOString() };
  log(`Starting Cline for ${owner_repo}...`, "green");

  const prompt = `
  Your task is to resolve an open issue in the repository '${owner_repo}' using the 'refactor-rl' MCP server tools.
  Follow this strict execution plan:
  1. **Analyze**: Call \`get_next_issue\` with owner/repo='${owner_repo}'.
    - Carefully read the issue body to understand the context, the bug, or the refactoring goal.
    - Identify which files need modification.
  2. **Setup**: Clone the git repository to your local working directory.
  3. **Implement**: 
    - specific_file = [Identify the target file based on your analysis].
    - Apply the required changes to the code. Ensure you maintain the existing coding style and formatting of the project.
  4. **Verify**: 
    - Read the modified file(s) back to confirm the changes are syntactically correct and address the issue requirements.
  5. **Submit**: 
    - Call \`submit_work\` with owner/repo='${owner_repo}'.
    - **CRITICAL: Write a professional Pull Request description.** Do not use generic text. Your description must include:
      - **Summary**: A clear, high-level explanation of what you changed.
      - **Rationale**: Why this change was necessary (referencing the issue analysis).
      - **Changes**: A bulleted list of specific modifications (e.g., "Added type safety to user object", "Fixed null pointer exception in helper function").
      - **Footer**: "Fixes #<Issue_ID>" (Extract the Issue ID from step 1).
  6. **Cleanup**: Delete the cloned repository from the working directory to free up space.
`;

  try {
    const proc = Bun.spawn(["cline", "-y", prompt], {
      cwd: WORK_DIR,
      stdout: "inherit",
      stderr: "inherit",
      env: Bun.env,
    });

    // Wait for the process to exit
    const exitCode = await proc.exited;

    isProcessing = false;
    currentTask = null;

    if (exitCode === 0) {
      log("Cline finished successfully!", "green");
      return { success: true, code: exitCode };
    } else {
      log(`Cline exited with code ${exitCode}`, "red");
      return { success: false, code: exitCode };
    }
  } catch (err) {
    isProcessing = false;
    currentTask = null;
    log(`Failed to start Cline: ${err.message}`, "red");
    throw err;
  }
}


// Health check endpoint
app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    processing: isProcessing,
    currentTask
  });
});

// Trigger endpoint
app.post("/trigger", async (req, res) => {
  try {
    const { owner_repo } = req.body;

    log(`Received trigger for ${owner_repo}`, "cyan");

    if (isProcessing) {
      return res.status(409).json({
        error: "Already processing a task",
        currentTask
      });
    }

    // Respond immediately, process in background
    res.status(202).json({
      status: "accepted",
      message: `Processing started for ${owner_repo}`,
      owner_repo
    });

    // Run Cline asynchronously
    try {
      await runCline(owner_repo);
    } catch (err) {
      log(`Error running Cline: ${err.message}`, "red");
    }

  } catch (error) {
    log(`Error processing request: ${error.message}`, "red");
    res.status(500).json({ error: "Internal server error" });
  }
});

app.listen(PORT, () => {
  console.log("");
  console.log(`${colors.green}========================================${colors.reset}`);
  console.log(`${colors.green}  RefactorRL Agent Server Started${colors.reset}`);
  console.log(`${colors.green}========================================${colors.reset}`);
  console.log(`${colors.cyan}Port:${colors.reset}       ${PORT}`);
  console.log(`${colors.cyan}Work Dir:${colors.reset}   ${WORK_DIR}`);
  console.log("");
  console.log(`${colors.yellow}Endpoints:${colors.reset}`);
  console.log(`  POST /trigger  - Trigger Cline with { owner, repo } or { repoUrl }`);
  console.log(`  GET  /health   - Health check & current status`);
  console.log("");
});
