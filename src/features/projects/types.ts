export type ProjectType = 'circuit' | 'robot' | 'code' | 'combined';

export interface ProjectDocument {
  schemaVersion: 1;
  [key: string]: unknown;
}

export interface LocalProject {
  id: string;
  projectName: string;
  description: string;
  projectType: ProjectType;
  projectData: ProjectDocument;
  createdAt: string;
  updatedAt: string;
}

export interface CloudProject extends LocalProject {
  userId: string;
  revisionTimestamp: string;
}
