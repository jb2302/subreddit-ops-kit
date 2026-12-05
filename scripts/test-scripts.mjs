#!/usr/bin/env node

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { validateAutoModContent } from './validate-automod.mjs';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const VALIDATE_CLI = resolve(__dirname, 'validate-automod.mjs');
const MERGE_CLI = resolve(__dirname, 'merge-automod.mjs');

function runNode(scriptPath, args) {
  return execFileSync(process.execPath, [scriptPath, ...args], {
    encoding: 'utf8'
  });
}

function runNodeExpectFail(scriptPath, args) {
  try {
    execFileSync(process.execPath, [scriptPath, ...args], {
      encoding: 'utf8',
      stdio: 'pipe'
    });
    assert.fail(`Expected failure for ${scriptPath} ${args.join(' ')}`);
  } catch (err) {
    assert.notEqual(err.status, 0);
    return err.stderr || '';
  }
}

test('validate-automod.mjs passes on every YAML file in automod/', () => {
  const output = runNode(VALIDATE_CLI, [join(ROOT, 'automod')]);
  assert.match(output, /All 7 file\(s\) valid/);
});

test('validate-automod.mjs catches invalid top-level keys and bad actions', () => {
  const badYaml = `---
type: submission
unknown_key: true
action: shadowban
---`;
  const res = validateAutoModContent(badYaml, 'bad.yaml');
  assert.ok(res.errors.some((e) => e.includes('Unknown AutoModerator key "unknown_key"')));
  assert.ok(res.errors.some((e) => e.includes('Invalid action "shadowban"')));
});

test('validate-automod.mjs catches invalid placeholders', () => {
  const badPlaceholder = `---
type: submission
action: filter
comment: "Hello {{not_a_real_placeholder}}"
---`;
  const res = validateAutoModContent(badPlaceholder, 'ph.yaml');
  assert.ok(res.errors.some((e) => e.includes('Invalid AutoModerator placeholder "{{not_a_real_placeholder}}"')));
});

test('validate-automod.mjs flags silent-censorship anti-patterns', () => {
  const censorYaml = `---
type: submission
title+body (includes): ["scam", "alternative to"]
action: remove
---`;
  const res = validateAutoModContent(censorYaml, 'censor.yaml');
  assert.ok(res.errors.some((e) => e.includes('Silent-censorship anti-pattern')));
});

test('merge-automod.mjs merges selected modules and passes validation', () => {
  const merged = runNode(MERGE_CLI, ['--modules', '01,02', '--sub', 'AcmeCRM']);
  assert.match(merged, /# Combined AutoModerator Configuration for r\/AcmeCRM/);
  const validation = validateAutoModContent(merged, 'merged.yaml');
  assert.equal(validation.errors.length, 0);
  assert.ok(validation.ruleCount >= 8);
});

test('merge-automod.mjs --modules all --out writes valid combined file', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'subreddit-ops-kit-'));
  const outPath = join(tempDir, 'automoderator.yaml');
  try {
    runNode(MERGE_CLI, ['--modules', 'all', '--sub', 'r/DevToolHub', '--out', outPath]);
    const written = readFileSync(outPath, 'utf8');
    assert.match(written, /r\/DevToolHub/);
    const validation = validateAutoModContent(written, outPath);
    assert.equal(validation.errors.length, 0);
    assert.ok(validation.ruleCount >= 15);
  } finally {
    rmSync(tempDir, { recursive: true, force: true });
  }
});

test('merge-automod.mjs rejects unknown modules', () => {
  const err = runNodeExpectFail(MERGE_CLI, ['--modules', '99']);
  assert.match(err, /Module "99" not found/);
});
