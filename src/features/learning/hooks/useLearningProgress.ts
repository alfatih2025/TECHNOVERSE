import { useEffect, useState } from 'react';
import type { LearningProgressState, LessonStatus } from '../types';
import { emptyProgress, loadLearningProgress, saveLearningProgress } from '../services/learningProgressStorage';
import { useAuth } from '../../auth/AuthProvider';
import { hasCloudProgressConsent, syncLearningProgress } from '../services/cloudProgressRepository';

export function useLearningProgress() {
  const [progress, setProgress] = useState<LearningProgressState>(loadLearningProgress);
  const [cloudSyncStatus,setCloudSyncStatus]=useState<'local'|'syncing'|'synced'|'error'>('local');
  const {user,cloudConfigured}=useAuth();

  useEffect(() => saveLearningProgress(progress), [progress]);
  useEffect(() => {
    if(!user||!cloudConfigured||!hasCloudProgressConsent(user.id)){setCloudSyncStatus('local');return;}
    let active=true;
    setCloudSyncStatus('syncing');
    const timer=window.setTimeout(()=>{
      void syncLearningProgress(user.id,progress).then(()=>{
        if(active)setCloudSyncStatus('synced');
      }).catch(()=>{
        if(active)setCloudSyncStatus('error');
      });
    },500);
    return()=>{active=false;window.clearTimeout(timer);};
  },[progress,user?.id,cloudConfigured]);
  useEffect(()=>{
    const reload=()=>setProgress(loadLearningProgress());
    window.addEventListener('technoverse:learning-progress-imported',reload);
    return()=>window.removeEventListener('technoverse:learning-progress-imported',reload);
  },[]);

  const openLesson = (lessonId: string) => setProgress((current) => ({
    ...current,
    lastOpenedLessonId: lessonId,
    lessons: {
      ...current.lessons,
      [lessonId]: {
        ...current.lessons[lessonId],
        status: current.lessons[lessonId]?.status === 'completed' ? 'completed' : 'in-progress',
        lastOpenedAt: new Date().toISOString(),
      },
    },
  }));

  const setStatus = (lessonId: string, status: LessonStatus, quizScore?: number) => setProgress((current) => ({
    ...current,
    lessons: {
      ...current.lessons,
      [lessonId]: {
        ...current.lessons[lessonId],
        status,
        ...(status === 'completed' ? { completedAt: new Date().toISOString() } : {}),
        ...(quizScore !== undefined ? { quizScore } : {}),
        ...(quizScore !== undefined ? { quizAttempts: (current.lessons[lessonId]?.quizAttempts ?? 0) + 1 } : {}),
      },
    },
  }));

  const resetProgress = () => setProgress(emptyProgress());

  return { progress, openLesson, setStatus, resetProgress, cloudSyncStatus };
}
