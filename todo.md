# Phase 1: Setup & Environment (Day 1)

- [x] Repository Init
- [ ] Create a new GitHub repo refactor-rl
- [x] Initialize a next.js project in a /web folder
- [x] Create a /kestra folder for flow definitions
- [x] Create a /agent folder for Cline scripts
- [ ] Vercel: Deploy the empty Next.js app to Vercel immediately (to secure the link)
- [ ] CodeRabbit: Install the CodeRabbit GitHub App on your new repo
- [x] Kestra: Install Kestra locally using Docker (docker run -p 8080:8080 kestra/kestra)
- [ ] Oumi: Pip install oumi (pip install oumi)

# Phase 2: The Frontend (Vercel)

- [x] UI Implementation
- [x] Create a simple form: Inputs for Repo URL and Target Path
- [x] Add a "Start Audit" button.
- [x] API Connection
- [x] Create a Next.js API route /api/audit that sends a POST request to your Kestra server (or Kestra Cloud).
- [ ] Tip: If running local Kestra, you might need ngrok to let Vercel talk to your localhost.

# Phase 3: The Brain & Orchestrator (Kestra + Oumi)

- [ ] Oumi Script (/kestra/analyze.py)
- [ ] Write a Python script that accepts a file path.
- [ ] Mock/Simple Version: Use a pre-trained LLM via Oumi to return a JSON: {"needs_refactor": true, "instruction": "Convert to TypeScript"}.
- [ ] Advanced Version (If time permits): Train a small adapter using Oumi on a dataset of "Before/After" code snippets.

- [x] Kestra Flow (/kestra/audit-flow.yaml)
- [x] Task 1: Start the flow using a webhook trigger.
- [x] Task 2: git.Clone (Clones the user's repo).
- [ ] Task 3: bash script to find files in the Target Path.
- [x] Task 4: Run the analyze.py script on found files.
- [x] Task 5: If condition -> check if needs_refactor is True.
- [x] Task 6: github.issues.Create -> Create an Issue titled "[RefactorRL] Fix {filename}".
- [ ] Task 7: Call the backend api webhook for finish status with issue URLs.

# Phase 4: The Agent (Cline)

- [x] Create MCP Server (/agent/mcp-server/index.js)
- [x] Initialize a Node.js project.
- [x] Install MCP SDK: npm install @modelcontextprotocol/sdk.
- [x] Tool 1 (get_next_issue): Uses GitHub API to fetch the oldest issue with label [RefactorRL]. Returns the issue body (file path + instructions).
- [x] Tool 2 (submit_work): Uses simple-git to: git add ., git commit, git push origin branch-name, gh pr create.
- [ ] Configure Cline
- [ ] Add your local MCP server to Cline's configuration file (usually cline_config.json or VS Code settings).
- [ ] Enable "Auto-Approve" or "Always Allow" permissions for this MCP server.
- [ ] Create the Daemon Script (/agent/start_daemon.sh)
- [ ] Write the loop:
    ```bash
    #!/bin/bash
        while true; do
        # Check for work (simple python/node script to check github API)
        if node check_queue.js; then
            echo "Work found! Waking Cline..."
            # Run Cline with the specific instruction
            cline run --prompt "Use get_next_issue to find the task, fix the code, and use submit_work." --auto-approve
        else
            echo "Waiting..."
            sleep 10
        fi
        done
    ```

# Phase 5: The Loop & Polish (Final Day)

- [ ] Testing
- [ ] Create a dummy-legacy.js file in your repo.
- [ ] Trigger the flow from the Vercel website.
- [ ] Watch Kestra create the issue.
- [ ] Run the Cline script and watch it fix the file.
- [ ] Verify CodeRabbit comments on the PR.
- [ ] Documentation
- [ ] Write the README.md using the Report text above.
- [ ] Crucial: Add a generic "Architecture Diagram" image (draw a simple box chart).
- [ ] Demo Video
- [ ] Record the screen showing the flow: Website Click -> Kestra Dashboard -> Terminal (Cline running) -> GitHub PR appearing.