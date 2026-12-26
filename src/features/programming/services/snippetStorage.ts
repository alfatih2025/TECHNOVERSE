import type { ProgrammingSnippet } from '../types';
import { loadLocalProjects, upsertLocalProject } from '../../projects/services/localProjectStorage';

const STORAGE_KEY = 'technoverse.programming.snippets.v1';

export function loadSnippets(): ProgrammingSnippet[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]');
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((item): item is ProgrammingSnippet =>
      typeof item === 'object' && item !== null &&
      'id' in item && typeof item.id === 'string' &&
      'name' in item && typeof item.name === 'string' &&
      'schemaVersion' in item && item.schemaVersion === 1 &&
      'source' in item && typeof item.source === 'string' &&
      'workspace' in item && typeof item.workspace === 'object' && item.workspace !== null &&
      'updatedAt' in item && typeof item.updatedAt === 'string' &&
      (!('mode' in item)||item.mode==='blocks'||item.mode==='code'),
    );
  } catch {
    return [];
  }
}

export function saveSnippet(snippet: ProgrammingSnippet) {
  const snippets = loadSnippets().filter(item => item.id !== snippet.id);
  localStorage.setItem(STORAGE_KEY, JSON.stringify([snippet, ...snippets].slice(0, 100)));
  const prior=loadLocalProjects().find(project=>project.id===snippet.id);
  upsertLocalProject({
    id:snippet.id,projectName:snippet.name,description:'Programming Lab snippet',
    projectType:'code',projectData:{schemaVersion:1,source:snippet.source,workspace:snippet.workspace},
    createdAt:prior?.createdAt??snippet.updatedAt,updatedAt:snippet.updatedAt,
  });
}
