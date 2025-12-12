# Refacto (RefactorRL)

Refacto is an automated code refactoring platform powered by AI agents. It orchestrates the process of auditing code repositories, identifying refactoring opportunities using LLMs, and automatically generating Pull Requests to apply fixes.

## 🚀 Features

-   **Automated Code Audit**: Scans repositories for code that needs refactoring.
-   **AI-Powered Analysis**: Uses Oumi and LLMs to analyze code quality and suggest improvements (e.g., converting to TypeScript).
-   **Workflow Orchestration**: Leverages Kestra to manage the end-to-end flow from scanning to issue creation.
-   **Autonomous Agent**: Uses Cline and MCP (Model Context Protocol) to pick up issues and submit Pull Requests automatically.
-   **Web Interface**: A simple Next.js dashboard to trigger audits.

## 🏗️ Architecture

The project consists of three main components:

1.  **Frontend (`/web`)**: A Next.js application deployed on Vercel. It provides a UI for users to submit a repository URL and target path for auditing.
2.  **Orchestrator (`/kestra`)**: Kestra flows that handle the heavy lifting:
    *   Cloning the repository.
    *   Running analysis scripts (powered by Oumi).
    *   Creating GitHub issues for identified problems.
3.  **Agent (`/agent`)**: A Cline-based agent that:
    *   Monitors for "RefactorRL" issues.
    *   Uses an MCP tool server to interact with GitHub.
    *   Applies fixes and submits Pull Requests.

## 🛠️ Tech Stack

-   **Frontend**: Next.js, React, Tailwind CSS
-   **Orchestration**: Kestra
-   **AI/ML**: Oumi, LLMs
-   **Agent**: Cline, Model Context Protocol (MCP)
-   **Infrastructure**: Docker, Vercel

## 📂 Project Structure

```
refacto/
├── web/            # Next.js frontend application
├── kestra/         # Kestra flow definitions and analysis scripts
├── agent/          # Cline scripts and MCP tool server
└── todo.md         # Project roadmap and tasks
```

## 🏁 Getting Started

### Prerequisites

-   Node.js & npm
-   Docker (for running Kestra locally)
-   Python (for Oumi scripts)

### Setup

1.  **Frontend**:
    ```bash
    cd web
    npm install
    npm run dev
    ```

2.  **Kestra (Local)**:
    ```bash
    docker run -p 8080:8080 kestra/kestra
    ```

3.  **Environment Variables**:
    Create a `.env` file in the `web` directory and configure:
    ```
    KESTRA_API_URL=http://localhost:8080/api/v1/executions/trigger/namespace/flow_id
    ```

## 🗺️ Roadmap

-   [x] Project Initialization
-   [x] Frontend UI Implementation
-   [ ] Kestra Flow Setup (Cloning, Analysis, Issue Creation)
-   [ ] Oumi Analysis Script
-   [ ] Agent Implementation (MCP Server, Cline Script)
-   [ ] End-to-End Testing

## 📄 License

[MIT](LICENSE)
