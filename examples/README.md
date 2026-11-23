# Runnable Examples (Zero External Credentials)

Every example in this folder runs locally with **zero API keys**, **zero cloud accounts**, and **zero network calls**.

## 1. End-to-End CLI Pipeline Demo (60 Seconds, No `npm install` Needed)

Run the full 5-stage pipeline (Grill-Me ambiguity loop → Spec compiler → DAG scaffold → Static pre-flight gate → Mock simulation → Python code generation) directly on Node.js 22.5+:

```bash
node examples/run-workflow-demo.mjs
```

### Try Other Built-in Templates

```bash
# Technical changelog & release brief pipeline
node examples/run-workflow-demo.mjs --template content-ops

# SRE alert & runbook triage pipeline
node examples/run-workflow-demo.mjs --template incident-triage

# Your own natural-language prompt
node examples/run-workflow-demo.mjs --prompt "Route customer support tickets by severity and draft replies"
```

### Export the Generated Python Orchestration Project

Write the complete 8-file Python project (`main.py`, `interfaces.py`, `tests/test_workflow.py`, `requirements.txt`, `.github/workflows/ci.yml`, `README.md`, `.env.example`, `.gitignore`) plus `spec.json` and `workflow.json`:

```bash
node examples/run-workflow-demo.mjs --emit ./demo-output
```

### Machine-Readable Output (CI / Scripting)

```bash
node examples/run-workflow-demo.mjs --json
```

## 2. Pre-Validated Workflow DAG JSON

[`workflows/b2b-lead-triage.json`](workflows/b2b-lead-triage.json) is a complete 6-node DAG covering all 5 built-in node types (`input`, `agent`, `tool`, `branch`, `output`).

With the local API running (`npm run dev:server`), you can submit it directly to the static pre-flight validator and mock simulator:

```bash
# Static pre-flight check (AST, reachability, schema, security boundary)
curl -s -X POST http://localhost:4000/api/workflow/preflight \
  -H 'content-type: application/json' \
  -d "{\"workflow\": $(cat examples/workflows/b2b-lead-triage.json)}" | jq

# Safe mock-handler simulation (zero I/O, zero credentials)
curl -s -X POST http://localhost:4000/api/workflow/simulate \
  -H 'content-type: application/json' \
  -d "{\"workflow\": $(cat examples/workflows/b2b-lead-triage.json)}" | jq
```

---

Need a production multi-agent workflow built and integrated into your company's stack in 14 days?
See the **$2,500 Fixed-Scope B2B Implementation Offer** at **[slashmantools.us/b2b-ai-implementation](https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=examples&utm_campaign=ai-workflow-builder)**.
