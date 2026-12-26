import { supabase } from '../../auth/supabaseClient';
import type { CloudProject, LocalProject, ProjectDocument } from '../types';
import { validateProjectDocument } from './localProjectStorage';

interface ProjectRow {
  id:string;
  user_id:string;
  project_name:string;
  description:string|null;
  project_type:CloudProject['projectType'];
  project_data:ProjectDocument;
  created_at:string;
  updated_at:string;
}

export class ProjectConflictError extends Error {
  constructor(){super('Cloud project changed since it was opened. Reload it or save a local copy before replacing it.');this.name='ProjectConflictError';}
}

function requireCloud(){
  if(!supabase)throw new Error('Supabase is not configured; cloud repository unavailable.');
  return supabase;
}

function fromRow(row:ProjectRow):CloudProject{
  return {id:row.id,userId:row.user_id,projectName:row.project_name,description:row.description??'',projectType:row.project_type,projectData:row.project_data,createdAt:row.created_at,updatedAt:row.updated_at,revisionTimestamp:row.updated_at};
}

export async function listCloudProjects(userId:string){
  const client=requireCloud();
  const {data,error}=await client.from('projects').select('id,user_id,project_name,description,project_type,project_data,created_at,updated_at').eq('user_id',userId).order('updated_at',{ascending:false});
  if(error)throw new Error('Could not load cloud projects.');
  return (data??[]).map(row=>fromRow(row as ProjectRow));
}

export async function createCloudProject(userId:string,project:Pick<LocalProject,'projectName'|'description'|'projectType'|'projectData'>){
  const client=requireCloud();
  if(project.projectName.trim().length<1||project.projectName.trim().length>80||project.description.length>500||!validateProjectDocument(project.projectData)||!validateProjectDocument({schemaVersion:1,name:project.projectName,description:project.description})){
    throw new Error('Project name or document is invalid; secrets and privileged credentials are not allowed.');
  }
  const {data,error}=await client.from('projects').insert({
    user_id:userId,project_name:project.projectName,description:project.description,project_type:project.projectType,project_data:project.projectData,
  }).select('id,user_id,project_name,description,project_type,project_data,created_at,updated_at').single();
  if(error||!data)throw new Error('Could not save cloud project.');
  return fromRow(data as ProjectRow);
}

export async function updateCloudProject(project:CloudProject,expectedRevision:string,patch:Partial<Pick<CloudProject,'projectName'|'description'|'projectData'>>){
  const client=requireCloud();
  if(patch.projectName!==undefined&&(patch.projectName.trim().length<1||patch.projectName.trim().length>80))throw new Error('Project name must contain 1–80 characters.');
  if(patch.description!==undefined&&(patch.description.length>500||!validateProjectDocument({schemaVersion:1,description:patch.description})))throw new Error('Project description is invalid or may contain secret credentials.');
  if(patch.projectData!==undefined&&!validateProjectDocument(patch.projectData))throw new Error('Project data is invalid or may contain secret credentials.');
  const changes:Record<string,unknown>={updated_at:new Date().toISOString()};
  if(patch.projectName!==undefined)changes.project_name=patch.projectName;
  if(patch.description!==undefined)changes.description=patch.description;
  if(patch.projectData!==undefined)changes.project_data=patch.projectData;
  const {data,error}=await client.from('projects').update(changes).eq('id',project.id).eq('user_id',project.userId).eq('updated_at',expectedRevision)
    .select('id,user_id,project_name,description,project_type,project_data,created_at,updated_at').maybeSingle();
  if(error)throw new Error('Could not update cloud project.');
  if(!data)throw new ProjectConflictError();
  return fromRow(data as ProjectRow);
}

export async function deleteCloudProject(project:CloudProject){
  const client=requireCloud();
  const {data,error}=await client.from('projects').delete().eq('id',project.id).eq('user_id',project.userId).select('id');
  if(error)throw new Error('Could not delete cloud project.');
  if(!data?.length)throw new Error('Project not found or no longer owned by this account.');
}
