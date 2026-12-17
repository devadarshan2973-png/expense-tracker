import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import test from 'node:test';

test('expense tracker commands add, list, summarize, and delete expenses', () => {
  const directory = mkdtempSync(join(tmpdir(), 'expense-tracker-'));
  const dataFile = join(directory, 'expenses.json');
  const run = (...args) => spawnSync(process.execPath, ['src/index.ts', ...args], {
    cwd: process.cwd(),
    encoding: 'utf8',
    env: { ...process.env, EXPENSES_FILE: dataFile },
  });

  try {
    assert.match(run('help').stdout, /Commands:/);
    assert.match(run('list').stdout, /No expenses found/);
    assert.equal(run('add', '--amount', '12.50', '--category', 'Food', '--description', 'Lunch').status, 0);
    assert.equal(run('add', '--amount', '8', '--category', 'Food', '--description', 'Snack').status, 0);
    assert.equal(run('add', '--amount', '25.75', '--category', 'Travel', '--description', 'Bus').status, 0);
    const list = run('list');
    assert.equal(list.status, 0);
    assert.match(list.stdout, /Lunch/);
    assert.match(list.stdout, /Snack/);
    assert.match(list.stdout, /Bus/);
    const summary = run('summary');
    assert.equal(summary.status, 0);
    assert.match(summary.stdout, /Food: 20\.50/);
    assert.match(summary.stdout, /Travel: 25\.75/);
    assert.equal(run('delete', '2').status, 0);
    assert.doesNotMatch(run('list').stdout, /Snack/);
    assert.equal(run('delete', '999').status, 1);
    assert.equal(run('add', '--amount', '0', '--category', 'Food', '--description', 'Invalid').status, 1);
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});
