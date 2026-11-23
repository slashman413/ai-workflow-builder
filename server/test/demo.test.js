/**
 * demo.test.js — verifies the zero-credential runnable workflow demo CLI
 * (`examples/run-workflow-demo.mjs`) and starter workflow JSON
 * (`examples/workflows/b2b-lead-triage.json`).
 *
 * Ensures the lead-magnet quickstart documented in README.md always executes
 * cleanly with zero external credentials or network access.
 */

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { preflightWorkflow } from '../src/domain/workflow/preflight.js';
import { simulateWorkflow } from '../src/domain/executor/simulation.js';

const REPO_ROOT = fileURLToPath(new URL('../..', import.meta.url));
const DEMO_SCRIPT = join(REPO_ROOT, 'examples', 'run-workflow-demo.mjs');
const STARTER_WORKFLOW = join(REPO_ROOT, 'examples', 'workflows', 'b2b-lead-triage.json');

/** Minimal environment with ZERO external API keys or secrets. */
function zeroCredEnv() {
  return {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    NODE_ENV: 'test',
  };
}

test('zero-credential demo CLI executes cleanly across default and built-in templates', () => {
  for (const template of ['lead-triage', 'content-ops', 'incident-triage']) {
    const raw = execFileSync(process.execPath, [DEMO_SCRIPT, '--template', template, '--json'], {
      cwd: REPO_ROOT,
      env: zeroCredEnv(),
      encoding: 'utf8',
    });
    const out = JSON.parse(raw);
    assert.equal(out.template, template);
    assert.equal(out.readinessBefore.ready, false);
    assert.equal(out.readinessAfter.ready, true);
    assert.equal(out.readinessAfter.score, 100);
    assert.equal(out.preflight.valid, true);
    assert.equal(out.preflight.security.executedCode, false);
    assert.equal(out.guardrailProbe.rejected, true);
    assert.ok(out.guardrailProbe.errorCodes.includes('CYCLE'));
    assert.ok(out.guardrailProbe.errorCodes.includes('SECURITY_BOUNDARY'));
    assert.equal(out.simulation.success, true);
    assert.equal(out.simulation.steps.length, out.workflow.nodes.length);
    assert.equal(out.generatedFiles.length, 8);
    assert.ok(out.b2bOfferUrl.includes('slashmantools.us/b2b-ai-implementation'));
  }
});

test('zero-credential demo CLI supports custom --prompt and --emit export', () => {
  const outDir = mkdtempSync(join(tmpdir(), 'awb-demo-test-'));
  try {
    const stdout = execFileSync(
      process.execPath,
      [DEMO_SCRIPT, '--prompt', 'Triage billing disputes into CRM notes', '--emit', outDir],
      {
        cwd: REPO_ROOT,
        env: zeroCredEnv(),
        encoding: 'utf8',
      },
    );
    assert.match(stdout, /AI Workflow Builder — Zero-Credential Starter Demo/);
    assert.match(stdout, /slashmantools\.us\/b2b-ai-implementation/);
    for (const rel of [
      'main.py',
      'interfaces.py',
      'tests/test_workflow.py',
      'requirements.txt',
      '.github/workflows/ci.yml',
      'spec.json',
      'workflow.json',
    ]) {
      assert.ok(existsSync(join(outDir, rel)), `expected emitted file ${rel}`);
    }
  } finally {
    rmSync(outDir, { recursive: true, force: true });
  }
});

test('starter workflow JSON passes static preflight and zero-credential simulation', async () => {
  const workflow = JSON.parse(readFileSync(STARTER_WORKFLOW, 'utf8'));
  const pf = preflightWorkflow(workflow);
  assert.equal(pf.valid, true, pf.summary);
  assert.equal(pf.errors.length, 0);
  assert.equal(pf.security.executedCode, false);

  const sim = await simulateWorkflow(workflow);
  assert.equal(sim.success, true);
  assert.equal(sim.steps.length, workflow.nodes.length);
});
