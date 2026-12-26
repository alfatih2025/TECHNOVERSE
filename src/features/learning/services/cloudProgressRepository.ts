import { supabase } from '../../auth/supabaseClient';
import { lessons } from '../data';
import type { LearningProgressState } from '../types';

const consentKey=(userId:string)=>`technoverse.cloud.progressConsent.v1.${userId}`;
export const hasCloudProgressConsent=(userId:string)=>localStorage.getItem(consentKey(userId))==='accepted';
export const acceptCloudProgressSync=(userId:string)=>localStorage.setItem(consentKey(userId),'accepted');

interface CloudProgressRow {
  lesson_id:string;
  status:'in-progress'|'completed';
  last_accessed_at:string|null;
  completed_at:string|null;
  assessment_score:number|null;
  assessment_attempts:number;
  updated_at:string;
}

export async function mergeLearningProgress(userId:string,local:LearningProgressState){
  if(!supabase)throw new Error('Cloud progress requires Supabase configuration.');
  const {data,error}=await supabase.from('lesson_progress')
    .select('lesson_id,status,last_accessed_at,completed_at,assessment_score,assessment_attempts,updated_at')
    .eq('user_id',userId);
  if(error)throw new Error('Could not read cloud learning progress.');
  const merged:LearningProgressState={version:1,lessons:{...local.lessons},lastOpenedLessonId:local.lastOpenedLessonId};
  for(const row of (data??[]) as CloudProgressRow[]){
    const current=merged.lessons[row.lesson_id];
    const courseLesson=lessons.find(lesson=>lesson.id===row.lesson_id);
    const score=row.assessment_score!==null&&courseLesson
      ? row.assessment_score*courseLesson.quizQuestions.length/100
      : current?.quizScore;
    const cloudCompleted=row.status==='completed';
    const localCompleted=current?.status==='completed';
    const cloudIsNewer=!current?.lastOpenedAt||!row.last_accessed_at||row.updated_at>current.lastOpenedAt;
    merged.lessons[row.lesson_id]={
      ...current,
      status:cloudCompleted||localCompleted?'completed':cloudIsNewer?row.status:current?.status??row.status,
      ...(row.last_accessed_at&&(!current?.lastOpenedAt||row.last_accessed_at>current.lastOpenedAt)?{lastOpenedAt:row.last_accessed_at}:{}),
      ...(row.completed_at?{completedAt:row.completed_at}:{}),
      ...(score!==undefined?{quizScore:score}:{}),
      quizAttempts:Math.max(current?.quizAttempts??0,row.assessment_attempts),
    };
  }
  return merged;
}

export async function syncLearningProgress(userId:string,state:LearningProgressState){
  if(!supabase)throw new Error('Cloud progress requires Supabase configuration.');
  const records=Object.entries(state.lessons).filter(([,progress])=>progress.status!=='not-started').map(([lessonId,progress])=>{
    const lesson=lessons.find(item=>item.id===lessonId);
    const scorePercent=progress.quizScore!==undefined&&lesson?.quizQuestions.length
      ? Math.round(progress.quizScore/lesson.quizQuestions.length*100)
      : null;
    return {
      user_id:userId,lesson_id:lessonId,status:progress.status,
      last_accessed_at:progress.lastOpenedAt??null,completed_at:progress.completedAt??null,
      assessment_score:scorePercent,assessment_attempts:progress.quizAttempts??0,
    };
  });
  if(!records.length)return;
  const {error}=await supabase.from('lesson_progress').upsert(records,{onConflict:'user_id,lesson_id'});
  if(error)throw new Error('Learning progress could not sync; local progress remains saved.');
}
