export type LessonDifficulty = 'Beginner' | 'Intermediate' | 'Advanced';
export type LessonStatus = 'not-started' | 'in-progress' | 'completed';

export interface LearningCategory {
  id: string;
  slug: string;
  title: string;
  description: string;
  outcomes: string[];
  difficultyRange: string;
  topicIds: string[];
}

export interface LearningTopic {
  id: string;
  categoryId: string;
  title: string;
  description: string;
  lessonIds: string[];
}

export interface LessonSection {
  type: 'text' | 'callout' | 'diagram' | 'table' | 'code' | 'steps' | 'mistakes';
  heading: string;
  body?: string;
  items?: string[];
  rows?: string[][];
  code?: string;
  language?: string;
  tone?: 'info' | 'warning' | 'tip';
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  type: 'multiple-choice' | 'true-false' | 'numeric';
  choices?: string[];
  answer: string | number;
  tolerance?: number;
  explanation: string;
  hint?: string;
}

export interface LessonExercise {
  id: string;
  prompt: string;
  solution: string;
  hint?: string;
}

export interface Lesson {
  id: string;
  slug: string;
  categoryId: string;
  topicId: string;
  title: string;
  summary: string;
  description: string;
  difficulty: LessonDifficulty;
  estimatedMinutes: number;
  tags: string[];
  objectives: string[];
  prerequisites: string[];
  sections: LessonSection[];
  exercises: LessonExercise[];
  quizQuestions: QuizQuestion[];
  relatedComponentIds?: string[];
}

export interface LessonProgress {
  status: LessonStatus;
  lastOpenedAt?: string;
  completedAt?: string;
  quizScore?: number;
  quizAttempts?: number;
}

export interface LearningProgressState {
  version: 1;
  lessons: Record<string, LessonProgress>;
  lastOpenedLessonId?: string;
}
