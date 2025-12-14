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

  const prompt = `Use get_next_issue tool with owner/repo='${owner_repo}' to find the task. Read the issue body to understand what file needs to be fixed and how. Clone the git repo. Make the required changes to the code. Verify by reading the file that changes are made. Then use submit_work tool with owner/repo='${owner_repo}' to commit and create a PR. Take the tools from the refactor-rl MCP server. Atlast delete the cloned repo from the workdir.`;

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
