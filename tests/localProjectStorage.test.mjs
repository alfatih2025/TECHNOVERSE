import test from 'node:test';
import assert from 'node:assert/strict';
import ts from 'typescript';
import { readFile } from 'node:fs/promises';

class MemoryStorage {
  values = new Map();
  getItem(key) { return this.values.get(key) ?? null; }
  setItem(key, value) { this.values.set(key, String(value)); }
}

globalThis.localStorage = new MemoryStorage();
globalThis.window = { dispatchEvent() {} };

const source = await readFile(new URL('../src/features/projects/services/localProjectStorage.ts', import.meta.url), 'utf8');
const compiled = ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 } }).outputText;
const storage = await import(`data:text/javascript;base64,${Buffer.from(compiled).toString('base64')}`);

test('creates, updates, duplicates, and deletes validated local projects', () => {
  const project = storage.createLocalProject('Circuit study', 'circuit', { schemaVersion: 1, components: [] });
  assert.equal(storage.loadLocalProjects()[0].id, project.id);
  const updated = storage.updateLocalProject(project.id, { projectName: 'Updated circuit' });
  assert.equal(updated.projectName, 'Updated circuit');
  const duplicate = storage.duplicateLocalProject(updated);
  assert.notEqual(duplicate.id, updated.id);
  assert.equal(storage.loadLocalProjects().length, 2);
  storage.deleteLocalProject(project.id);
  assert.deepEqual(storage.loadLocalProjects().map(item => item.id), [duplicate.id]);
});

test('rejects invalid, oversized, and credential-bearing project documents', () => {
  assert.throws(() => storage.createLocalProject('', 'code', { schemaVersion: 1 }), /Nama proyek/);
  assert.throws(() => storage.createLocalProject('Invalid', 'code', { schemaVersion: 2 }), /Dokumen proyek/);
  assert.throws(() => storage.createLocalProject('Secret', 'code', { schemaVersion: 1, api_key: 'private-value' }), /Dokumen proyek/);
  assert.throws(() => storage.createLocalProject('Too large', 'code', { schemaVersion: 1, data: 'x'.repeat(1_000_001) }), /Dokumen proyek/);
});
