# Refacto

**Refacto** is an AI-powered code refactoring platform that automates the entire process from code analysis to pull request creation. It orchestrates intelligent code auditing, identifies refactoring opportunities using LLMs, and automatically generates GitHub issues and PRs to apply fixes.

## ✨ Features

### Core Capabilities
- **🤖 AI-Powered Analysis**: Use Gemini 2.5 Flash via Kestra's AI Agent plugin for intelligent, context-aware refactoring suggestions
- **📋 Automatic Issue Creation**: Creates detailed GitHub issues with analysis reports and recommendations
- **🔧 Autonomous Fixes**: Cline agent picks up issues and submits Pull Requests automatically

### Platform Features
- **🔐 User Authentication**: Secure JWT-based authentication with PostgreSQL backend
- **📊 Issue Tracking**: Track all GitHub issues created from your audits
- **🎨 Modern UI**: Beautiful glassmorphism design with dark mode support
- **⚡ Workflow Orchestration**: Kestra handles the end-to-end pipeline

## 🏗️ Architecture

```mermaid
flowchart LR
    A[Web UI] --> B[Next.js API]
    B --> C[Kestra Webhook]
    C --> D[Clone Repo]
    D --> E[Read Target File]
    E --> F[Gemini AI Agent]
    F --> G[Create GitHub Issue]
    G --> H[Webhook Server]
    H --> I[Cline Agent]
    I --> J[Submit PR]
```

### Components

1. **Frontend (`/web`)**: Next.js 15 application with:
   - User authentication (register/login)
   - Code audit submission form
   - Issue tracking dashboard
   - PostgreSQL database for users and issues

2. **Orchestrator (`/kestra`)**: Kestra flows that:
   - Clone target repositories
   - Read target file content
   - Run AI-powered analysis via Gemini AI Agent plugin
   - Create GitHub issues with detailed reports
   - Trigger the agent webhook

3. **Agent (`/agent`)**: Autonomous code fixing with:
   - MCP server with GitHub integration tools
   - Webhook server for Kestra callbacks
   - Cline integration for automated PR creation

## 🛠️ Tech Stack

| Layer | Technologies |
|-------|-------------|
| **Frontend** | Next.js 15, React 19, TypeScript, Tailwind CSS |
| **Backend** | Next.js API Routes, PostgreSQL, JWT |
| **Orchestration** | Kestra, Kestra AI Agent Plugin |
| **AI/ML** | Gemini 2.5 Flash |
| **Agent** | Cline, Model Context Protocol (MCP) |
| **Runtime** | Bun, Docker |

## 📂 Project Structure

```
refacto/
├── web/                    # Next.js frontend application
│   ├── app/               # App router pages & components
│   │   ├── components/    # Shared components (Navbar, Auth)
│   │   ├── api/          # API routes (auth, audit, webhook)
│   │   ├── login/        # Login page
│   │   ├── register/     # Registration page
│   │   └── issues/       # Issues dashboard
│   └── database/         # PostgreSQL connection & auth utils
├── kestra/                # Kestra flow definitions
│   ├── run-audit.yaml    # Main audit workflow
│   ├── docker-compose.yml # Kestra Docker setup
│   ├── analysis.py       # Legacy static analysis (not used)
│   └── extract.py        # Legacy report parsing (not used)
├── agent/                 # Cline agent & MCP server
│   ├── mcp-server/       # MCP tool server (GitHub integration)
│   └── webhook_server.js # Express server for Kestra callbacks
└── todo.md               # Project roadmap
```

## 🚀 Getting Started

### Prerequisites

- Node.js 18+ or Bun
- Docker (for Kestra)
- PostgreSQL database
- Gemini API Key (for AI analysis)

### 1. Database Setup

Create a PostgreSQL database and run the schema:

```sql
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE issues (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id),
    owner_repo VARCHAR(255) NOT NULL,
    issue_url TEXT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2. Frontend Setup

```bash
cd web
bun install

# Create .env file
cat > .env << EOF
DATABASE_URL=postgresql://user:password@localhost:5432/refacto
JWT_SECRET=your-secret-key-here
KESTRA_API_URL=http://localhost:8080/api/v1/executions/webhook/company.team1/run-audit/abcdef
EOF

bun run dev
```

### 3. Kestra Setup

```bash
cd kestra
docker-compose up -d
```

Then import `run-audit.yaml` into Kestra and configure secrets:
- `API_KEY`: Your Gemini API key
- `GITHUB_TOKEN`: GitHub personal access token with repo permissions

### 4. Agent Setup

```bash
cd agent
bun install

# Start the webhook server
bun run webhook_server.js

# Configure Cline with the MCP server
cd mcp-server
bun install
```

## 🎯 Usage

1. **Register/Login** at the web interface
2. **Submit an Audit**:
   - Enter a GitHub repository URL
   - Specify the target file path
   - (Optional) Add an AI prompt for specific refactoring
3. **Monitor Results**:
   - View created issues in the Issues dashboard
   - Check GitHub for the generated issue
4. **Automatic Fixes**:
   - The Cline agent picks up issues
   - Submits PRs with the fixes

## 🗺️ Roadmap

- [x] Project initialization
- [x] Frontend UI with authentication
- [x] Kestra workflow (clone, analyze, issue creation)
- [x] Static analysis (Pylint, Flake8, custom checks)
- [x] AI-powered analysis (Gemini AI Agent integration)
- [x] Issue tracking per user
- [x] MCP server with GitHub tools
- [x] Agent webhook server
- [ ] CodeRabbit integration
- [ ] Training custom refactoring models
- [ ] Multi-file analysis support

## 📄 License

[MIT](LICENSE)
