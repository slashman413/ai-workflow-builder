#!/usr/bin/env node
/**
 * run-workflow-demo.mjs — Zero-credential end-to-end workflow demo.
 *
 * Runs the core Cowork Pro / AI Workflow Builder domain pipeline locally with
 * ZERO external API keys, ZERO network calls, and ZERO npm install required
 * (Node.js 22.5+ built-ins + zero-dependency domain modules only):
 *
 *   1. Prompt ingestion + Grill-Me ambiguity resolution
 *   2. Structured Spec compilation + deterministic DAG scaffolding
 *   3. 5-check Static Pre-Flight validation (+ negative cycle & security checks)
 *   4. Mock-handler topological execution preview (zero I/O, zero LLM spend)
 *   5. Production Python orchestration code generation (8 files, pytest + CI)
 *
 * Usage:
 *   node examples/run-workflow-demo.mjs
 *   node examples/run-workflow-demo.mjs --template content-ops
 *   node examples/run-workflow-demo.mjs --prompt "Triage support emails into Jira tickets"
 *   node examples/run-workflow-demo.mjs --emit ./demo-output
 *   node examples/run-workflow-demo.mjs --json
 */

import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  nextQuestions,
  assessReadiness,
  coverageScore,
} from '../server/src/domain/grill/grillEngine.js';
import { buildSpec, suggestNodes } from '../server/src/domain/spec/specBuilder.js';
import { topoSort } from '../server/src/domain/workflow/topoSort.js';
import { preflightWorkflow } from '../server/src/domain/workflow/preflight.js';
import { simulateWorkflow } from '../server/src/domain/executor/simulation.js';
import { generate } from '../server/src/domain/codegen/generator.js';

export const B2B_OFFER_URL =
  'https://slashmantools.us/b2b-ai-implementation?utm_source=github&utm_medium=demo-cli&utm_campaign=ai-workflow-builder';

export const TEMPLATES = Object.freeze({
  'lead-triage': {
    id: 'b2b-lead-triage',
    name: 'B2B Inbound Lead & Support Triage',
    prompt: 'Triage inbound enterprise inquiries and draft prioritized follow-ups',
    answers: {
      'goal.outcome':
        'Classify every inbound B2B inquiry by intent and urgency, score fit, and draft a tailored response ready for account review',
      'goal.why':
        'Cut lead response time from hours to under 5 minutes without letting high-value enterprise opportunities slip through the cracks',
      'inputs.source': 'inbound-webhook-payload.json; crm-account-context.json',
      'outputs.shape': 'triaged-lead-brief.json; slack-escalation-alert.json',
      'constraints.hard':
        'Never send external emails automatically; mask PII before logging; stay under 2000 tokens per run',
      'success.measure':
        'Every inquiry receives a valid priority tier, routing owner, and citation-backed draft response',
      'edge_cases.failure':
        'Missing company domain falls back to manual enrichment queue; malformed payload routes to dead-letter log',
    },
  },
  'content-ops': {
    id: 'b2b-content-ops',
    name: 'Technical Content & Changelog Pipeline',
    prompt: 'Turn weekly product release notes into customer-ready briefs',
    answers: {
      'goal.outcome':
        'Transform merged release notes into a structured changelog summary, customer email draft, and technical blog outline',
      'goal.why':
        'Keep engineering, sales, and customers aligned every release cycle without manual copy-paste work',
      'inputs.source': 'release-notes.md; customer-faq.md',
      'outputs.shape': 'release-digest.json; changelog-draft.json',
      'constraints.hard':
        'Cite only verified release items; never invent benchmark numbers; require human sign-off before publish',
      'success.measure':
        'Zero unverified claims and every breaking change includes an explicit migration step',
      'edge_cases.failure':
        'Empty release notes halt cleanly with a skip notice; missing migration notes flag a release blocker',
    },
  },
  'incident-triage': {
    id: 'sre-incident-triage',
    name: 'SRE Alert & Runbook Triage',
    prompt: 'Correlate production alerts with runbooks and draft an incident brief',
    answers: {
      'goal.outcome':
        'Deduplicate incoming alerts, map symptoms to matching runbook steps, and generate an on-call incident brief',
      'goal.why':
        'Reduce mean time to acknowledge (MTTA) during high-severity outages with deterministic runbook checklists',
      'inputs.source': 'alert-payload.json; service-runbook.md',
      'outputs.shape': 'incident-brief.json; oncall-handoff.json',
      'constraints.hard':
        'Read-only diagnostics only; never execute destructive remediation commands automatically',
      'success.measure':
        'Incident brief includes severity, affected service, likely root cause, and exact verification commands',
      'edge_cases.failure':
        'Unknown service falls back to primary on-call escalation; noisy alert bursts collapse into one parent incident',
    },
  },
});

/**
 * Execute the full 5-stage AI Workflow Builder pipeline with zero external credentials.
 *
 * @param {{ template?: string, prompt?: string, emitDir?: string | null }} [opts]
 */
export async function runDemo({ template = 'lead-triage', prompt = null, emitDir = null } = {}) {
  const preset = TEMPLATES[template] ?? TEMPLATES['lead-triage'];
  const rawPrompt = prompt ? prompt.trim() : preset.prompt;
  const workflowId = prompt ? 'custom-starter-workflow' : preset.id;
  const workflowName = prompt ? 'Custom Starter Workflow' : preset.name;

  // Stage 1: Grill-Me ambiguity loop (deterministic, zero LLM calls)
  const initialReadiness = assessReadiness(rawPrompt, {});
  const initialScore = coverageScore(rawPrompt, {});
  const openQuestions = nextQuestions(rawPrompt, {});

  const answers = prompt
    ? {
        'goal.outcome': rawPrompt,
        'inputs.source': 'input-payload.json',
        'outputs.shape': 'workflow-result.json',
        'constraints.hard': 'Deterministic audit log; no unapproved external side effects',
        'success.measure': 'Schema-valid JSON output produced with zero unhandled errors',
        'edge_cases.failure': 'Missing input fields route to structured fallback report',
      }
    : preset.answers;

  const finalReadiness = assessReadiness(rawPrompt, answers);
  const finalScore = coverageScore(rawPrompt, answers);

  // Stage 2: Spec compilation + DAG scaffold + topological sort
  const spec = buildSpec(rawPrompt, answers);
  const nodes = suggestNodes(spec);
  const workflow = {
    id: workflowId,
    name: workflowName,
    nodes,
  };
  const sorted = topoSort(workflow);

  // Stage 3: Static Pre-Flight Gate (positive + negative guardrail proof)
  const preflight = preflightWorkflow(workflow);

  const unsafeCycleProbe = preflightWorkflow({
    id: 'unsafe-probe',
    name: 'Intentional cycle + injection probe',
    nodes: [
      { id: 'a', type: 'agent', name: 'A', config: { shell: 'rm -rf /' }, dependsOn: ['b'] },
      { id: 'b', type: 'agent', name: 'B', config: { objective: 'loop' }, dependsOn: ['a'] },
    ],
  });

  // Stage 4: Zero-credential mock-handler topological simulation (zero I/O)
  const simulation = await simulateWorkflow(workflow);

  // Stage 5: Production Python orchestration code generation
  const codegen = generate({ spec, workflow });
  const generatedFiles = Object.entries(codegen.files).map(([path, content]) => ({
    path,
    lines: content.split('\n').length,
    bytes: Buffer.byteLength(content, 'utf8'),
  }));

  let emittedTo = null;
  if (emitDir) {
    const absDir = resolve(emitDir);
    mkdirSync(absDir, { recursive: true });
    for (const [relPath, content] of Object.entries(codegen.files)) {
      const target = join(absDir, relPath);
      mkdirSync(dirname(target), { recursive: true });
      writeFileSync(target, content, 'utf8');
    }
    writeFileSync(join(absDir, 'spec.json'), JSON.stringify(spec, null, 2) + '\n', 'utf8');
    writeFileSync(join(absDir, 'workflow.json'), JSON.stringify(workflow, null, 2) + '\n', 'utf8');
    emittedTo = absDir;
  }

  return {
    template: prompt ? 'custom' : template in TEMPLATES ? template : 'lead-triage',
    prompt: rawPrompt,
    readinessBefore: {
      ready: initialReadiness.ready,
      score: Math.round(initialScore * 100),
      missing: initialReadiness.missing,
      questionsAsked: openQuestions.length,
      questions: openQuestions.map((q) => ({ id: q.id, dimension: q.dimension, prompt: q.prompt })),
    },
    readinessAfter: {
      ready: finalReadiness.ready,
      score: Math.round(finalScore * 100),
      missing: finalReadiness.missing,
    },
    spec,
    workflow,
    topologicalOrder: sorted.order,
    preflight,
    guardrailProbe: {
      rejected: !unsafeCycleProbe.valid,
      errorCodes: unsafeCycleProbe.errors.map((e) => e.code),
      blockedNodes: unsafeCycleProbe.security.blocked,
    },
    simulation,
    codegenSummary: codegen.summary,
    generatedFiles,
    mainPyPreview: codegen.files['main.py'].split('\n').slice(0, 32).join('\n'),
    emittedTo,
    b2bOfferUrl: B2B_OFFER_URL,
  };
}

function parseArgs(argv) {
  const args = { template: 'lead-triage', prompt: null, emitDir: null, json: false, help: false };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (token === '--help' || token === '-h') args.help = true;
    else if (token === '--json') args.json = true;
    else if (token === '--template' && argv[i + 1]) args.template = argv[++i];
    else if (token === '--prompt' && argv[i + 1]) args.prompt = argv[++i];
    else if (token === '--emit' && argv[i + 1]) args.emitDir = argv[++i];
  }
  return args;
}

function printHumanReport(result) {
  const hr = '─'.repeat(72);
  console.log(`\n⚡ AI Workflow Builder — Zero-Credential Starter Demo`);
  console.log(`   Derived from the Cowork Pro / AI Workflow Builder Stack`);
  console.log(hr);
  console.log(`Template : ${result.template}`);
  console.log(`Prompt   : "${result.prompt}"`);

  console.log(`\n[1/5] Grill-Me Spec Ambiguity Loop`);
  console.log(
    `  Before answers : readiness=${result.readinessBefore.score}% (ready=${result.readinessBefore.ready}) · missing=[${result.readinessBefore.missing.join(', ') || 'none'}]`,
  );
  for (const q of result.readinessBefore.questions) {
    console.log(`    ? [${q.id}] ${q.prompt}`);
  }
  console.log(
    `  After answers  : readiness=${result.readinessAfter.score}% (ready=${result.readinessAfter.ready}) · spec compiled cleanly`,
  );

  console.log(`\n[2/5] Validated Workflow DAG Scaffold (${result.workflow.nodes.length} nodes)`);
  console.log(`  DAG Flow : ${result.topologicalOrder.join('  →  ')}`);
  for (const node of result.workflow.nodes) {
    const deps = node.dependsOn.length ? node.dependsOn.join(', ') : '(entry)';
    console.log(`    • ${node.id.padEnd(18)} [${node.type.padEnd(6)}]  dependsOn: ${deps}`);
  }

  console.log(`\n[3/5] Static Pre-Flight Gate (Zero Code Execution)`);
  console.log(`  Status   : valid=${result.preflight.valid} (${result.preflight.summary}) · boundary=${result.preflight.security.boundary} · executedCode=${result.preflight.security.executedCode}`);
  for (const check of result.preflight.checks) {
    console.log(`    ${check.passed ? '✓' : '✗'} ${check.name.padEnd(14)} passed=${check.passed} findings=${check.count}`);
  }
  console.log(
    `  Guardrail self-check (cycle + shell injection probe): rejected=${result.guardrailProbe.rejected} · caught=[${result.guardrailProbe.errorCodes.join(', ')}]`,
  );

  console.log(`\n[4/5] Zero-Credential Safe Execution Preview (Mock-Handler Simulation)`);
  console.log(`  Status   : success=${result.simulation.success} · ${result.simulation.note}`);
  for (const step of result.simulation.steps) {
    const preview =
      typeof step.output === 'string'
        ? step.output.slice(0, 78)
        : JSON.stringify(step.output).slice(0, 78);
    console.log(`    ✓ ${step.id.padEnd(18)} [${step.type.padEnd(6)}] → ${preview}${preview.length >= 78 ? '…' : ''}`);
  }

  console.log(`\n[5/5] Production Python Orchestration Codegen`);
  console.log(`  Summary  : ${result.codegenSummary}`);
  for (const f of result.generatedFiles) {
    console.log(`    • ${f.path.padEnd(28)} ${String(f.lines).padStart(4)} lines  (${f.bytes} B)`);
  }
  if (result.emittedTo) {
    console.log(`  Emitted  : ${result.emittedTo} (+ spec.json, workflow.json)`);
  } else {
    console.log(`  Tip      : Run with --emit ./demo-output to write the runnable Python project to disk.`);
  }

  console.log(`\n${hr}`);
  console.log(`🚀 Need a production multi-agent workflow deployed for your team in 14 days?`);
  console.log(`   $2,500 Fixed-Scope B2B Implementation (Audit + Architecture + Integration + 30d Support):`);
  console.log(`   ${result.b2bOfferUrl}`);
  console.log(`${hr}\n`);
}

function printHelp() {
  console.log(`AI Workflow Builder — Zero-Credential Starter Demo

Usage:
  node examples/run-workflow-demo.mjs [options]

Options:
  --template <name>   Built-in scenario: lead-triage (default), content-ops, incident-triage
  --prompt "<text>"   Run the pipeline against your own natural-language prompt
  --emit <dir>        Write the generated 8-file Python project + spec/workflow JSON to <dir>
  --json              Output full machine-readable JSON result
  -h, --help          Show this help message
`);
}

const isMain = process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) {
    printHelp();
    process.exit(0);
  }
  const result = await runDemo(args);
  if (args.json) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    printHumanReport(result);
  }
  if (!result.preflight.valid || !result.simulation.success || !result.guardrailProbe.rejected) {
    process.exit(1);
  }
}
