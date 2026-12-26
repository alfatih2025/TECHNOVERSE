import type { LocalProject, ProjectDocument, ProjectType } from '../types';

export const LOCAL_PROJECTS_KEY='technoverse.projects.local.v1';

function isProject(value: unknown): value is LocalProject {
  if(typeof value!=='object'||value===null)return false;
  const project=value as Partial<LocalProject>;
  return typeof project.id==='string'&&typeof project.projectName==='string'&&
    typeof project.description==='string'&&
    ['circuit','robot','code','combined'].includes(project.projectType??'')&&
    typeof project.projectData==='object'&&project.projectData!==null&&project.projectData.schemaVersion===1&&
    typeof project.createdAt==='string'&&typeof project.updatedAt==='string';
}

export function validateProjectDocument(value: unknown): value is ProjectDocument {
  if(typeof value!=='object'||value===null||Array.isArray(value))return false;
  const encoded=JSON.stringify(value);
  if(encoded.length>1_000_000||(value as {schemaVersion?:unknown}).schemaVersion!==1)return false;
  const inspect=(item:unknown):boolean=>{
    if(Array.isArray(item))return item.every(inspect);
    if(typeof item==='string')return !/(?:gh[pousr]_[A-Za-z0-9]{30,}|sk-[A-Za-z0-9]{24,}|eyJ[A-Za-z0-9_-]{30,}\.[A-Za-z0-9_-]{10,})/.test(item);
    if(typeof item!=='object'||item===null)return true;
    return Object.entries(item).every(([key,child])=>!/(?:password|secret|service[_-]?role|access[_-]?token|api[_-]?key)/i.test(key)&&inspect(child));
  };
  return inspect(value);
}

export function loadLocalProjects(): LocalProject[] {
  try {
    const parsed:unknown=JSON.parse(localStorage.getItem(LOCAL_PROJECTS_KEY)??'[]');
    return Array.isArray(parsed)?parsed.filter(isProject):[];
  } catch { return []; }
}

function writeProjects(projects:LocalProject[]){
  localStorage.setItem(LOCAL_PROJECTS_KEY,JSON.stringify(projects.slice(0,200)));
  window.dispatchEvent(new CustomEvent('technoverse:local-projects-changed'));
}

export function upsertLocalProject(project:LocalProject){
  if(!isProject(project)||!validateProjectDocument(project.projectData))throw new Error('Dokumen proyek lokal tidak valid.');
  const current=loadLocalProjects().filter(item=>item.id!==project.id);
  writeProjects([project,...current]);
  return project;
}

export function createLocalProject(projectName:string,projectType:ProjectType,projectData:ProjectDocument,description=''){
  const name=projectName.trim();
  if(name.length<1||name.length>80)throw new Error('Nama proyek harus berisi 1–80 karakter.');
  if(!validateProjectDocument(projectData))throw new Error('Dokumen proyek tidak valid atau terlalu besar.');
  const now=new Date().toISOString();
  const project:LocalProject={id:crypto.randomUUID(),projectName:name,description:description.trim().slice(0,500),projectType,projectData,createdAt:now,updatedAt:now};
  writeProjects([project,...loadLocalProjects()]);
  return project;
}

export function updateLocalProject(id:string,patch:Partial<Pick<LocalProject,'projectName'|'description'|'projectData'>>){
  const projects=loadLocalProjects();
  const current=projects.find(project=>project.id===id);
  if(!current)throw new Error('Proyek lokal tidak ditemukan.');
  const projectName=patch.projectName?.trim()??current.projectName;
  const projectData=patch.projectData??current.projectData;
  if(projectName.length<1||projectName.length>80)throw new Error('Nama proyek harus berisi 1–80 karakter.');
  if(!validateProjectDocument(projectData))throw new Error('Dokumen proyek tidak valid atau terlalu besar.');
  const updated={...current,...patch,projectName,projectData,updatedAt:new Date().toISOString()};
  writeProjects(projects.map(project=>project.id===id?updated:project));
  return updated;
}

export function deleteLocalProject(id:string){
  writeProjects(loadLocalProjects().filter(project=>project.id!==id));
}

export function duplicateLocalProject(project:LocalProject){
  return createLocalProject(`${project.projectName} copy`,project.projectType,project.projectData,project.description);
}
