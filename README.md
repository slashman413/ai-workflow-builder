<div align="center">

# ⚡ AI Workflow Builder

### Open-Source Spec-First Multi-Agent Workflow Starter — Derived from the Cowork Pro Stack

**Turn a single natural-language prompt into a validated, dependency-checked multi-agent AI workflow — with an interactive Grill-Me spec loop, static pre-flight security gate, zero-credential simulation, and production Python code generation.**

[![B2B Implementation: $2,500 Fixed Scope](https://img.shields.io/badge/B2B_Implementation-$2,500_Fixed_Scope_(14--Day_SLA)-6366f1?style=for-the-badge)](https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=for-the-badge)](LICENSE)
[![Node 22.5+](https://img.shields.io/badge/Node-22.5%2B-339933.svg?style=for-the-badge&logo=node.js&logoColor=white)](https://nodejs.org/)
[![CI](https://img.shields.io/badge/CI-lint%20%7C%20test%20%7C%20coverage%20%7C%20security-22c55e?style=for-the-badge)](.github/workflows/ci-cd.yml)

**[⚡ 5-Minute Quickstart](#-5-minute-quickstart-zero-external-credentials)** •
**[▶️ Runnable Demo](#-runnable-workflow-demo-60-seconds-zero-api-keys)** •
**[🏗️ Architecture](#-architecture-overview)** •
**[📡 REST API](#-rest-api-overview)** •
**[🚀 $2,500 B2B Implementation](#-need-this-deployed-in-production-for-your-team)**

</div>

> [!IMPORTANT]
> ### 💼 Want this implemented for your team? Fixed-scope $2,500 setup
> Done-for-you B2B AI workflow implementation (14-day SLA). Want a production multi-agent workflow engineered and integrated into your company's live stack without spending months building glue code?
>
> **Includes:** Full workflow audit · Custom multi-agent architecture (Cowork Pro / AI Workflow Builder stack) · End-to-end production integration · **14-day delivery SLA** · **30 days post-launch support**.
>
> 👉 **[View Full Scope & Book Your $2,500 Fixed-Scope Implementation on slashmantools.us →](https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)**
>
> 📖 How the 5-day build works, step by step: **[How to Wire an AI Workflow Builder Into a Small Team's Ops in 5 Days](https://slashmantools.us/blog/wire-ai-workflow-builder-small-team-ops-5-days/?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)**

---

## 🖼️ Studio Preview

![AI Workflow Builder visual studio and DAG designer](workflow-builder-demo.png)

---

## 💡 Why This Exists

Most teams building multi-agent AI pipelines hit one of two walls:

1. **Hand-wired prompt glue** that silently breaks in production because requirements, failure modes, and schema boundaries were never pinned down.
2. **Heavy orchestration frameworks** that demand cloud lock-in, API keys, and boilerplate before you can even validate whether your workflow graph is sound.

**AI Workflow Builder** is the open-source starter derived from the **[Cowork](https://github.com/slashman413/cowork) / Cowork Pro** multi-agent stack. You start with **one plain-language prompt**, and the engine walks you through five deterministic stages:

| Stage | What It Does | Why It Matters |
|-------|-------------|----------------|
| **1. Grill-Me Spec Loop** | Detects missing critical dimensions (`goal`, `inputs`, `outputs`, `success`) and asks only the questions that resolve ambiguity | Catches spec bugs *before* writing code or burning LLM tokens |
| **2. DAG Scaffolding** | Compiles your resolved spec into a typed Directed Acyclic Graph (`input → agent → tool → branch → output`) | Enforces explicit dependencies and deterministic topological order |
| **3. Static Pre-Flight Gate** | Checks cycles, reachability, config schemas, tool allow-lists, and blocks executable payload injection | Guarantees `executedCode: false` during validation — nothing unsafe ships |
| **4. Zero-Credential Simulation** | Runs a deterministic mock-handler topological dry run with zero I/O, zero network calls, and zero API keys | Lets any engineer verify data flow in seconds with $0 LLM cost |
| **5. Python Codegen & Runtime** | Compiles the validated DAG into an 8-file typed Python project (`main.py`, `interfaces.py`, `pytest`, retry/fallback handlers, GitHub Actions CI) | Zero lock-in: own and deploy clean Python anywhere, or run in the built-in Node studio |

---

## ⚡ 5-Minute Quickstart (Zero External Credentials)

**Prerequisites:**
- [Node.js 22.5+](https://nodejs.org/) (`node --version`) — uses the built-in `node:sqlite` module
- `git`
- **Zero external credentials required** — no OpenAI key, no Anthropic key, no Clerk account, and no Stripe setup needed to run the demo, test suite, or local studio.

### ▶️ Runnable Workflow Demo (60 Seconds, Zero API Keys)

Because the core `server/src/domain/` layer has **zero external dependencies**, you can clone and run the complete 5-stage workflow pipeline immediately — **without even running `npm install`**:

```bash
git clone https://github.com/slashman413/ai-workflow-builder.git
cd ai-workflow-builder
node examples/run-workflow-demo.mjs
```

*(If you already ran `npm install`, `npm run demo` runs the exact same command.)*

#### Expected Output

```text
⚡ AI Workflow Builder — Zero-Credential Starter Demo
   Derived from the Cowork Pro / AI Workflow Builder Stack
────────────────────────────────────────────────────────────────────────
Template : lead-triage
Prompt   : "Triage inbound enterprise inquiries and draft prioritized follow-ups"

[1/5] Grill-Me Spec Ambiguity Loop
  Before answers : readiness=0% (ready=false) · missing=[goal, inputs, outputs, success]
    ? [goal.outcome] What is the single concrete outcome a successful run must produce?
    ? [inputs.source] What are the exact inputs (files, URLs, API responses, user text) and where do they come from?
    ? [outputs.shape] What exact artifact should the workflow emit, and in what format?
    ? [success.measure] How will you know a run was correct — what would make you reject the output?
  After answers  : readiness=100% (ready=true) · spec compiled cleanly

[2/5] Validated Workflow DAG Scaffold (6 nodes)
  DAG Flow : input.collect  →  agent.goal  →  tool.constraints  →  branch.edgeCases  →  tool.validation  →  output.deliver
    • input.collect      [input ]  dependsOn: (entry)
    • agent.goal         [agent ]  dependsOn: input.collect
    • tool.constraints   [tool  ]  dependsOn: agent.goal
    • branch.edgeCases   [branch]  dependsOn: tool.constraints
    • tool.validation    [tool  ]  dependsOn: branch.edgeCases
    • output.deliver     [output]  dependsOn: tool.validation

[3/5] Static Pre-Flight Gate (Zero Code Execution)
  Status   : valid=true (ok: 0 warnings) · boundary=static-only · executedCode=false
    ✓ structural     passed=true findings=0
    ✓ reachability   passed=true findings=0
    ✓ schema         passed=true findings=0
    ✓ toolBoundary   passed=true findings=0
    ✓ security       passed=true findings=0
  Guardrail self-check (cycle + shell injection probe): rejected=true · caught=[CYCLE, SECURITY_BOUNDARY]

[4/5] Zero-Credential Safe Execution Preview (Mock-Handler Simulation)
  Status   : success=true · Mock-handler topological simulation — deterministic, zero I/O, no user code executed.
    ✓ input.collect      [input ] → {"inbound-webhook-payload.json":"[mock loaded inbound-webhook-payload.json]","…
    ✓ agent.goal         [agent ] → [mock agent "agent.goal"] Objective: Classify every inbound B2B inquiry by int…
    ✓ tool.constraints   [tool  ] → {"results":{"Never send external emails automatically":false,"mask PII before …
    ✓ branch.edgeCases   [branch] → {"node_id":"branch.edgeCases","warnings":[],"handled":[],"mock":true}
    ✓ tool.validation    [tool  ] → {"results":{"Every inquiry receives a valid priority tier":false,"routing owne…
    ✓ output.deliver     [output] → {"triaged-lead-brief.json":"[mock delivered to triaged-lead-brief.json]","slac…

[5/5] Production Python Orchestration Codegen
  Summary  : Generated 8 files, 1 agent, 2 tools
    • main.py                       311 lines  (12100 B)
    • interfaces.py                  66 lines  (1645 B)
    • tests/test_workflow.py        166 lines  (6285 B)
    • requirements.txt                4 lines  (92 B)
    • README.md                      92 lines  (3291 B)
    • .env.example                    4 lines  (101 B)
    • .gitignore                      7 lines  (55 B)
    • .github/workflows/ci.yml       22 lines  (446 B)
```

#### Customize & Export the Demo

```bash
# Try other built-in B2B templates
node examples/run-workflow-demo.mjs --template content-ops
node examples/run-workflow-demo.mjs --template incident-triage

# Run against your own prompt
node examples/run-workflow-demo.mjs --prompt "Route customer support tickets by severity and draft replies"

# Export the complete 8-file Python project + spec.json + workflow.json to disk
node examples/run-workflow-demo.mjs --emit ./demo-output

# Machine-readable JSON output for CI scripts
node examples/run-workflow-demo.mjs --json
```

See [`examples/README.md`](examples/README.md) for all starter templates and [`examples/workflows/b2b-lead-triage.json`](examples/workflows/b2b-lead-triage.json) for a pre-validated workflow DAG JSON.

---

### 🖥️ Launch the Full Visual Studio & Local REST API (Minutes 2–5)

Install workspaces and boot both the Node.js API (`:4000`) and React Studio (`:5173`):

```bash
npm install              # installs server/ and web/ workspaces
npm run dev              # starts API (:4000) + Vite studio (:5173)
```

Open **[http://localhost:5173](http://localhost:5173)**. The Vite dev server proxies `/api` to the backend, local SQLite (`server/data/app.db`) is created automatically, and dev/test auth mode works out of the box with zero external credentials.

#### Verify via REST API (`curl`)

In a second terminal, validate and simulate the starter workflow over HTTP:

```bash
# 1. Check API health
curl -s http://localhost:4000/api/health

# 2. Run static pre-flight validation on the starter DAG
curl -s -X POST http://localhost:4000/api/workflow/preflight \
  -H 'content-type: application/json' \
  -d "{\"workflow\": $(cat examples/workflows/b2b-lead-triage.json)}"

# 3. Run zero-credential mock simulation
curl -s -X POST http://localhost:4000/api/workflow/simulate \
  -H 'content-type: application/json' \
  -d "{\"workflow\": $(cat examples/workflows/b2b-lead-triage.json)}"
```

---

## 🏗️ Architecture Overview

### 1. End-to-End Compilation Pipeline

```mermaid
flowchart LR
  P["Plain-Language Prompt"] --> G["Grill-Me Engine\n(6 Spec Dimensions)"]
  G -->|Ambiguous| Q["Clarifying Questions"]
  Q --> G
  G -->|Ready Spec| S["DAG Scaffolder\n+ TopoSort"]
  S --> PF["Static Pre-Flight Gate\n(Cycles · Reachability · Schema · Security)"]
  PF -->|Valid DAG| SIM["Zero-Credential\nMock Simulation"]
  PF -->|Valid DAG| CG["Python Codegen\n(main.py · interfaces.py · pytest · CI)"]
  PF -->|Valid DAG| RT["Closed-Handler\nExecution Engine"]
```

### 2. Hexagonal (Ports & Adapters) Modular Monolith

The repository is an **npm-workspaces monorepo** (`server/` + `web/`) organized around strict inward-pointing dependencies:

```text
  Browser (React 18 + Vite 6)
        │  HTTP / SSE (/api/*)
        ▼
┌──────────────────────────────────────────────────────────────────────┐
│  server/src/adapters/http/        Inbound REST + SSE + Auth + CORS   │
│        │                                                             │
│        ▼                                                             │
│  server/src/application/          Use-case services & port contracts │
│        │   (Project · GrillStream · Execution · Publish · Vault)     │
│        ├──────────────────────────────────────────┐                  │
│        ▼                                          ▼                  │
│  server/src/domain/ (ZERO external imports)   server/src/adapters/   │
│   ├── grill/      (deterministic Q&A engine)   ├── persistence/      │
│   ├── spec/       (Spec compiler + scaffolder) │   (node:sqlite /    │
│   ├── workflow/   (DAG validator · topoSort ·  │    in-memory)       │
│   │                5-check preflight AST gate) ├── github/           │
│   ├── executor/   (zero-I/O mock simulator)    └── analytics/        │
│   ├── codegen/    (8-file Python generator)                          │
│   └── vault/      (AES-GCM envelope crypto)   server/src/execution/  │
│                                                (closed 5-handler     │
│                                                 DAG runtime)         │
└──────────────────────────────────────────────────────────────────────┘
```

### Workspaces & Key Guarantees

| Component | Stack | Architectural Guarantee |
|-----------|-------|-------------------------|
| **`server/src/domain/`** | Pure Node.js ESM (0 deps) | Zero Express/SQLite imports; runs on a bare checkout; >95% line coverage |
| **`server/src/execution/`** | Node.js ESM | Closed built-in handler table (`input`, `agent`, `tool`, `branch`, `output`) with concurrency caps, timeouts, retries, pause/resume/cancel |
| **`server/src/adapters/`** | Express 5 · `node:sqlite` | SQLite default (zero external DB server), optional `USE_MEMORY=1`, multi-tenant org scoping, OpenAPI contract drift test |
| **`web/`** | React 18 · Vite 6 · XYFlow | Interactive 3-stage studio (Prompt → Grill-Me → Visual DAG Designer) |
| **`examples/`** | Node.js 22.5+ ESM | Zero-credential runnable CLI demo + starter workflow JSONs |

### Security Posture & Safety Invariants

- **No user-authored code executes on the server:** `POST /api/workflow/simulate` uses closed mock handlers with zero filesystem, network, or subprocess I/O (enforced by [`server/test/safety.test.js`](server/test/safety.test.js)).
- **Static pre-flight refuses executable payloads:** Config keys like `shell`, `exec`, `eval`, `command`, or `subprocess(` are blocked with `SECURITY_BOUNDARY` before persistence or export.
- **OpenAPI drift guard:** [`server/test/contract.test.js`](server/test/contract.test.js) introspects the live Express router against [`openapi.yaml`](openapi.yaml) on every CI run.
- **Envelope-encrypted key vault & RBAC:** Production deployments support Clerk JWT sessions, tenant-scoped SQLite queries, and AES-GCM wrapped LLM keys (disabled by default in local dev mode so onboarding requires zero secrets).

---

## 💼 Need This Deployed in Production for Your Team?

Use this repository freely under the MIT license to prototype and self-host. When you want a **production-hardened, custom multi-agent system integrated into your real tools (CRM, Slack, Jira, GitHub, internal APIs, private LLMs)** without burning engineering sprints, we offer a fixed-scope implementation package:

| | **Open-Source Starter (This Repo)** | **$2,500 Fixed-Scope B2B Implementation** |
|---|---|---|
| **Price** | Free (MIT License) | **$2,500 fixed** (no hourly billing surprises) |
| **Delivery Timeline** | Self-paced | **14-day delivery SLA** |
| **Workflow Audit & Architecture** | DIY using starter templates | Custom audit + architecture built on the Cowork Pro / AI Workflow Builder stack |
| **Production Integrations** | Local SQLite + mock/BYO keys | End-to-end integration with your webhooks, CRM, Slack, databases & LLM providers |
| **Guardrails & Observability** | Built-in pre-flight & tests | Tailored PII/approval gates, error recovery, CI/CD & runbook handoff |
| **Post-Launch Support** | GitHub Issues | **30 days dedicated post-launch support** |

> **Ready to ship your workflow in 14 days?**
> 👉 **[Lock In the $2,500 Fixed-Scope B2B Implementation Offer on slashmantools.us →](https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)**

---

## 🛠️ Everyday Commands

| Command | Description |
|---------|-------------|
| `node examples/run-workflow-demo.mjs` | Run the zero-credential 5-stage workflow demo (no `npm install` needed) |
| `npm run demo` | Same zero-credential CLI demo via npm script |
| `npm run dev` | Run local REST API (`:4000`) + React Studio (`:5173`) concurrently |
| `npm run dev:server` / `npm run dev:web` | Run backend or frontend workspace individually |
| `npm test` | Run the full server test suite (`node --test`, 330+ tests) |
| `npm run lint` | Run ESLint across `server/src` and `server/test` |
| `npm run build` | Build the production React SPA bundle to `web/dist/` |
| `npm start` | Start the API server in production mode (SQLite persistence) |

### Pre-GA Security & Quality Gates

```bash
node scripts/security/secret-scan.mjs      # Heuristic secret-pattern scan across the tree
node scripts/security/coverage-gate.mjs    # Threshold line-coverage gate (≥ 90%; ~95% today)
bash scripts/security/security-gate.sh     # npm audit + secret scan + OSV vulnerability check
```

---

## ⚙️ Server Configuration (All Optional Locally)

| Env var | Default | Purpose |
|---------|---------|---------|
| `PORT` | `4000` | API listen port |
| `DB_FILE` | `./data/app.db` | SQLite database path (auto-created on boot) |
| `USE_MEMORY` | — | Set to `1` for ephemeral in-memory storage |
| `NODE_ENV` | — | `production` enforces strict CORS & fail-closed auth |
| `AUTH_MODE` | `test` | `test` enables zero-credential local dev (`dev-org`); `clerk` enforces Clerk JWTs |
| `VAULT_KEK` | — | 32-byte base64 envelope key for LLM key vault (production only) |
| `STRIPE_SECRET_KEY` / `STRIPE_WEBHOOK_SECRET` | — | Optional Stripe billing integration (fails closed with 503 if unset) |
| `GITHUB_CLIENT_ID` / `GITHUB_CLIENT_SECRET` | — | Optional GitHub OAuth for 1-click repository publishing |
| `POSTHOG_API_KEY` | — | Optional privacy-preserving funnel analytics (allowlisted properties only) |

---

## 📡 REST API Overview

All endpoints live under `/api` and are verified against [`openapi.yaml`](openapi.yaml) by CI:

| Method | Path | Purpose |
|--------|------|---------|
| `GET` | `/api/health` | Liveness + readiness probe (DB check, version, uptime) |
| `POST` | `/api/projects` | Create a project from a natural-language prompt |
| `GET` | `/api/projects/{id}/grill` | Retrieve next Grill-Me clarifying questions & readiness score |
| `POST` | `/api/projects/{id}/answers` | Submit answers and advance the compiled Spec |
| `POST` | `/api/projects/{id}/workflow/scaffold` | Scaffold a validated workflow DAG from the Spec |
| `GET` / `PUT` | `/api/projects/{id}/workflow` | Read or replace the workflow DAG (validated on save) |
| `POST` | `/api/workflow/preflight` | Run the 5-check static AST & security pre-flight validator |
| `POST` | `/api/workflow/simulate` | Execute a zero-credential mock-handler topological simulation |
| `POST` | `/api/projects/{id}/publish` | Export generated Python orchestration project to GitHub |

Full request/response schemas and error codes: [`docs/api-reference.md`](docs/api-reference.md).

---

## 📚 Documentation

| Guide | What You'll Learn |
|-------|-------------------|
| [Runnable Examples](examples/README.md) | CLI templates, Python export (`--emit`), and API `curl` recipes |
| [Usage Guide](docs/usage-guide.md) | Step-by-step walkthrough from prompt to validated workflow |
| [API Reference](docs/api-reference.md) | Complete endpoint payloads, auth headers, and error codes |
| [Architecture](docs/ARCHITECTURE.md) | C4 diagrams, hexagonal boundaries, and module seams |
| [Domain Model](docs/DOMAIN.md) | Ubiquitous language (`Project`, `Spec`, `Workflow`, `Node`) |
| [Deployment Guide](docs/deployment-guide.md) | Self-hosting via Node.js, Docker, or Railway |
| [ADRs](docs/adr/) | Architecture Decision Records behind the stack |
| [Contributing](docs/CONTRIBUTING.md) | Local dev setup, test gates, and PR checklist |

---

## 🛍️ Slashman Tools Ecosystem

| Offering | Description |
|----------|-------------|
| **[B2B AI Workflow Implementation ($2,500 Fixed Scope)](https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)** | Done-for-you workflow audit, custom multi-agent architecture, end-to-end integration, 14-day SLA & 30 days support |
| **[Cowork MCP](https://github.com/slashman413/cowork)** | Open-source self-hosted multi-agent task queue & MCP control plane |
| **[AI Workflow Builder Web](https://workflow-builders.com/?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)** | Product overview and self-host starter landing page |
| **[Slashman Tools](https://slashmantools.us/?utm_source=github&utm_medium=readme&utm_campaign=ai-workflow-builder)** | Practical AI automation guides, developer tools, and templates |

---

## Attribution & License

Ecosystem integrations and third-party licenses are documented in [`ATTRIBUTIONS.md`](ATTRIBUTIONS.md).

Released under the [MIT License](LICENSE). Built by [@slashman413](https://github.com/slashman413).
