import type { LearningProgressState } from '../types';

const KEY = 'technoverse.learning.progress.v1';

export const emptyProgress = (): LearningProgressState => ({ version: 1, lessons: {} });

export function loadLearningProgress(): LearningProgressState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return emptyProgress();
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || !('version' in parsed) || parsed.version !== 1 || !('lessons' in parsed) || typeof parsed.lessons !== 'object' || parsed.lessons === null || Array.isArray(parsed.lessons)) return emptyProgress();
    const lessons:LearningProgressState['lessons']={};
    for(const [id,value] of Object.entries(parsed.lessons)){
      if(typeof value!=='object'||value===null)continue;
      const record=value as Record<string,unknown>;
      if(!['not-started','in-progress','completed'].includes(String(record.status)))continue;
      const cleanTimestamp=(timestamp:unknown)=>typeof timestamp==='string'&&!Number.isNaN(Date.parse(timestamp))?timestamp:undefined;
      const lastOpenedAt=cleanTimestamp(record.lastOpenedAt);
      const completedAt=cleanTimestamp(record.completedAt)??(record.status==='completed'?lastOpenedAt:undefined);
      const score=typeof record.quizScore==='number'&&Number.isFinite(record.quizScore)&&record.quizScore>=0?record.quizScore:undefined;
      const attempts=typeof record.quizAttempts==='number'&&Number.isInteger(record.quizAttempts)&&record.quizAttempts>=0?record.quizAttempts:undefined;
      lessons[id]={
        status:record.status as LearningProgressState['lessons'][string]['status'],
        ...(lastOpenedAt?{lastOpenedAt}:{}),
        ...(completedAt?{completedAt}:{}),
        ...(score!==undefined?{quizScore:score}:{}),
        ...(attempts!==undefined?{quizAttempts:attempts}:{}),
      };
    }
    const lastId='lastOpenedLessonId' in parsed&&typeof parsed.lastOpenedLessonId==='string'?parsed.lastOpenedLessonId:undefined;
    return {version:1,lessons,...(lastId?{lastOpenedLessonId:lastId}:{})};
  } catch {
    return emptyProgress();
  }
}

export function saveLearningProgress(state: LearningProgressState) {
  localStorage.setItem(KEY, JSON.stringify(state));
}
