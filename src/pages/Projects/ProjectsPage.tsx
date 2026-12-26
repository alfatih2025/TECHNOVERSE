import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowDownToLine, Cloud, Copy, ExternalLink, FolderKanban, Pencil, Plus, RefreshCw, Save, Trash2 } from 'lucide-react';
import { useAuth } from '../../features/auth/AuthProvider';
import { createCloudProject, deleteCloudProject, listCloudProjects, ProjectConflictError, updateCloudProject } from '../../features/projects/services/cloudProjectRepository';
import { createLocalProject, deleteLocalProject, duplicateLocalProject, loadLocalProjects, updateLocalProject, validateProjectDocument } from '../../features/projects/services/localProjectStorage';
import type { CloudProject, LocalProject } from '../../features/projects/types';

export function ProjectsPage(){
  const auth=useAuth();
  const [localProjects,setLocalProjects]=useState<LocalProject[]>(loadLocalProjects);
  const [cloudProjects,setCloudProjects]=useState<CloudProject[]>([]);
  const [selectedIds,setSelectedIds]=useState<string[]>([]);
  const [opened,setOpened]=useState<LocalProject|CloudProject|null>(null);
  const [projectJson,setProjectJson]=useState('');
  const [conflicted,setConflicted]=useState<CloudProject|null>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [message,setMessage]=useState('');
  const openProject=(project:LocalProject|CloudProject)=>{setOpened(project);setProjectJson(JSON.stringify(project.projectData,null,2));};

  const refreshCloud=useCallback(async()=>{
    if(!auth.user||!auth.cloudConfigured){setCloudProjects([]);return;}
    setBusy(true);setError('');
    try{setCloudProjects(await listCloudProjects(auth.user.id));}
    catch(caught){setError(caught instanceof Error?caught.message:'Cloud project list unavailable.');}
    finally{setBusy(false);}
  },[auth.user?.id,auth.cloudConfigured]);

  useEffect(()=>{
    const refreshLocal=()=>setLocalProjects(loadLocalProjects());
    window.addEventListener('technoverse:local-projects-changed',refreshLocal);
    window.addEventListener('storage',refreshLocal);
    return()=>{window.removeEventListener('technoverse:local-projects-changed',refreshLocal);window.removeEventListener('storage',refreshLocal);};
  },[]);
  useEffect(()=>{void refreshCloud();},[refreshCloud]);

  const addLocal=()=>{
    const name=window.prompt('Nama proyek lokal:','Proyek baru');
    if(!name?.trim())return;
    try{
      const project=createLocalProject(name,'code',{schemaVersion:1,source:'',workspace:{}},'Proyek code lokal');
      setLocalProjects(loadLocalProjects());setOpened(project);setMessage('Proyek disimpan pada perangkat ini.');
    }catch(caught){setError(caught instanceof Error?caught.message:'Local project could not be created.');}
  };

  const addCloud=async()=>{
    if(!auth.user)return;
    const name=window.prompt('Nama proyek cloud:','Proyek baru');
    if(!name?.trim())return;
    setBusy(true);setError('');
    try{
      const project=await createCloudProject(auth.user.id,{projectName:name.trim(),description:'',projectType:'code',projectData:{schemaVersion:1,source:'',workspace:{}}});
      setCloudProjects(current=>[project,...current]);setOpened(project);setMessage('Proyek dibuat di cloud.');
    }catch(caught){setError(caught instanceof Error?caught.message:'Cloud project could not be created.');}
    finally{setBusy(false);}
  };

  const renameLocal=(project:LocalProject)=>{
    const name=window.prompt('Nama proyek:',project.projectName);
    if(!name?.trim())return;
    try{updateLocalProject(project.id,{projectName:name});setLocalProjects(loadLocalProjects());setMessage('Nama proyek lokal diperbarui.');}
    catch(caught){setError(caught instanceof Error?caught.message:'Local project could not be updated.');}
  };
  const renameCloud=async(project:CloudProject)=>{
    const name=window.prompt('Nama proyek cloud:',project.projectName);
    if(!name?.trim())return;
    setBusy(true);setError('');
    try{const updated=await updateCloudProject(project,project.revisionTimestamp,{projectName:name.trim()});setCloudProjects(current=>current.map(item=>item.id===updated.id?updated:item));setMessage('Nama cloud project diperbarui.');}
    catch(caught){if(caught instanceof ProjectConflictError){setConflicted(project);setError(caught.message);}else setError(caught instanceof Error?caught.message:'Cloud project could not be updated.');}
    finally{setBusy(false);}
  };

  const removeLocal=(project:LocalProject)=>{
    if(!window.confirm(`Hapus proyek lokal “${project.projectName}” dari perangkat ini?`))return;
    deleteLocalProject(project.id);setLocalProjects(loadLocalProjects());setMessage('Proyek lokal dihapus.');
  };
  const removeCloud=async(project:CloudProject)=>{
    if(!window.confirm(`Hapus proyek cloud “${project.projectName}” dari akun Anda?`))return;
    setBusy(true);setError('');
    try{await deleteCloudProject(project);setCloudProjects(current=>current.filter(item=>item.id!==project.id));setMessage('Cloud project dihapus.');}
    catch(caught){setError(caught instanceof Error?caught.message:'Cloud project could not be deleted.');}
    finally{setBusy(false);}
  };
  const duplicateCloud=async(project:CloudProject)=>{
    if(!auth.user)return;
    setBusy(true);setError('');
    try{const copy=await createCloudProject(auth.user.id,{projectName:`${project.projectName} copy`,description:project.description,projectType:project.projectType,projectData:project.projectData});setCloudProjects(current=>[copy,...current]);setMessage('Salinan cloud dibuat.');}
    catch(caught){setError(caught instanceof Error?caught.message:'Cloud project could not be duplicated.');}
    finally{setBusy(false);}
  };

  const importSelected=async()=>{
    if(!auth.user)return;
    const selected=localProjects.filter(project=>selectedIds.includes(project.id));
    if(!selected.length)return;
    if(!window.confirm(`Import ${selected.length} proyek terpilih ke akun cloud? Salinan lokal tidak akan dihapus. Proyek bernama sama akan dilewati.`))return;
    setBusy(true);setError('');
    let imported=0;let skipped=0;let failed=0;const failures:string[]=[];
    for(const project of selected){
      if(!validateProjectDocument(project.projectData)){skipped++;continue;}
      if(cloudProjects.some(cloud=>cloud.projectName.toLowerCase()===project.projectName.toLowerCase())){skipped++;continue;}
      try{const created=await createCloudProject(auth.user.id,project);setCloudProjects(current=>[created,...current]);imported++;}
      catch{failed++;failures.push(project.projectName);}
    }
    setBusy(false);setSelectedIds([]);
    setMessage(`Import: ${imported} berhasil, ${skipped} dilewati, ${failed} gagal. Salinan lokal tetap utuh.`);
    if(failures.length)setError(`Tidak dapat mengimpor: ${failures.join(', ')}. Periksa koneksi dan coba lagi.`);
  };

  const preserveLocalCopy=(project:CloudProject)=>{
    try{
      const copy=createLocalProject(`${project.projectName} local copy`,project.projectType,project.projectData,project.description);
      setLocalProjects(loadLocalProjects());setConflicted(null);setError('');setMessage(`Salinan lokal “${copy.projectName}” dipertahankan tanpa menimpa revisi cloud.`);
    }catch(caught){setError(caught instanceof Error?caught.message:'Could not preserve a local copy.');}
  };

  const saveProjectData=async()=>{
    if(!opened)return;
    let parsed:unknown;
    try{parsed=JSON.parse(projectJson);}catch{setError('Project data must be valid JSON.');return;}
    if(!validateProjectDocument(parsed)){setError('Project JSON harus berupa object schemaVersion 1 dan maksimal 1 MB.');return;}
    setBusy(true);setError('');
    try{
      if('userId' in opened){
        const updated=await updateCloudProject(opened,opened.revisionTimestamp,{projectData:parsed});
        setCloudProjects(current=>current.map(project=>project.id===updated.id?updated:project));openProject(updated);
        setMessage('Project data cloud tersimpan.');
      }else{
        const updated=updateLocalProject(opened.id,{projectData:parsed});
        setLocalProjects(loadLocalProjects());openProject(updated);
        setMessage('Project data lokal tersimpan.');
      }
    }catch(caught){
      if(caught instanceof ProjectConflictError&&'userId' in opened){setConflicted(opened);setError(caught.message);}
      else setError(caught instanceof Error?caught.message:'Project data could not be saved.');
    }finally{setBusy(false);}
  };

  const exportLocal=()=>{
    const payload=JSON.stringify({schemaVersion:1,projects:localProjects},null,2);
    const url=URL.createObjectURL(new Blob([payload],{type:'application/json'}));
    const anchor=document.createElement('a');anchor.href=url;anchor.download='technoverse-local-backup.json';anchor.click();URL.revokeObjectURL(url);
  };

  return <div className="projects-page">
    <header className="projects-header"><div><span className="eyebrow">MY PROJECTS · PHASE 8</span><h1>Proyek tersimpan.</h1><p>Proyek demo tetap lokal. Akun cloud hanya digunakan jika Supabase dikonfigurasi dan Anda masuk.</p></div><div className="projects-actions"><button type="button" className="button button-outline" onClick={exportLocal} disabled={!localProjects.length}><ArrowDownToLine size={15}/> Backup lokal</button><button type="button" className="button button-primary" onClick={addLocal}><Plus size={15}/> Proyek lokal</button>{auth.user&&<button type="button" className="button button-primary" onClick={()=>void addCloud()} disabled={busy}><Cloud size={15}/> Proyek cloud</button>}</div></header>
    {!auth.cloudConfigured&&<div className="cloud-notice"><strong>Demo lokal</strong><span>Cloud sync nonaktif karena belum ada konfigurasi Supabase.</span><Link to="/account">Konfigurasi akun</Link></div>}
    {auth.cloudConfigured&&!auth.user&&<div className="cloud-notice"><strong>Belum masuk</strong><span>Proyek tetap tersimpan lokal sampai Anda memilih masuk.</span><Link to="/account">Masuk untuk cloud</Link></div>}
    {auth.user&&localProjects.length>0&&<div className="migration-panel"><div><strong>Import terpilih ke cloud</strong><p>Pilih data lokal yang ingin disalin. Data sumber tidak dihapus; nama yang sudah ada akan dilewati.</p></div><button type="button" className="button button-outline" onClick={()=>void importSelected()} disabled={busy||!selectedIds.length}><Cloud size={14}/> Import {selectedIds.length}</button></div>}
    {message&&<div className="account-message" role="status">{message}</div>}{error&&<div className="account-error" role="alert">{error}</div>}
    {conflicted&&<div className="conflict-panel" role="alert"><strong>Cloud conflict</strong><p>Revisi tersimpan di server lebih baru dari yang sedang diedit. Reload cloud projects atau simpan salinan lokal.</p><button type="button" className="button button-outline" onClick={()=>preserveLocalCopy(conflicted)}><Save size={14}/> Simpan salinan lokal</button><button type="button" className="button button-outline" onClick={()=>{setConflicted(null);void refreshCloud();}}>Reload versi cloud</button></div>}
    <section className="projects-section"><div className="projects-section-heading"><FolderKanban size={18}/><h2>Disimpan di perangkat ini</h2><span>{localProjects.length}</span></div>{localProjects.length?<div className="project-list">{localProjects.map(project=><article className="saved-project" key={project.id}><label className="project-select"><input type="checkbox" checked={selectedIds.includes(project.id)} onChange={event=>setSelectedIds(ids=>event.target.checked?[...ids,project.id]:ids.filter(id=>id!==project.id))} disabled={!auth.user}/><span>{project.projectName}</span></label><small>{project.projectType.toUpperCase()} · {new Date(project.updatedAt).toLocaleString()}</small><div><button onClick={()=>openProject(project)}><ExternalLink size={14}/> Open</button><button onClick={()=>renameLocal(project)}><Pencil size={14}/> Rename</button><button onClick={()=>{duplicateLocalProject(project);setLocalProjects(loadLocalProjects());}}><Copy size={14}/> Duplicate</button><button onClick={()=>removeLocal(project)}><Trash2 size={14}/> Delete</button></div></article>)}</div>:<div className="projects-empty">Belum ada proyek lokal. Snippet dari Programming Lab juga muncul di daftar ini.</div>}</section>
    {auth.user&&<section className="projects-section"><div className="projects-section-heading"><Cloud size={18}/><h2>Cloud projects</h2><span>{cloudProjects.length}</span><button className="icon-button" type="button" onClick={()=>void refreshCloud()} disabled={busy} aria-label="Refresh cloud project list"><RefreshCw size={14}/></button></div>{cloudProjects.length?<div className="project-list">{cloudProjects.map(project=><article className="saved-project" key={project.id}><strong>{project.projectName}</strong><small>{project.projectType.toUpperCase()} · Revisi {new Date(project.revisionTimestamp).toLocaleString()}</small><div><button onClick={()=>openProject(project)}><ExternalLink size={14}/> Open</button><button onClick={()=>void renameCloud(project)} disabled={busy}><Pencil size={14}/> Rename</button><button onClick={()=>void duplicateCloud(project)} disabled={busy}><Copy size={14}/> Duplicate</button><button onClick={()=>void removeCloud(project)} disabled={busy}><Trash2 size={14}/> Delete</button></div></article>)}</div>:<div className="projects-empty">{busy?'Memuat proyek cloud…':'Belum ada proyek cloud untuk akun ini.'}</div>}</section>}
    {opened&&<section className="project-open-panel"><header><div><span className="eyebrow">PROJECT DATA · {opened.projectType}</span><h2>{opened.projectName}</h2></div><button type="button" onClick={()=>setOpened(null)}>Tutup</button></header><label>Project JSON<textarea value={projectJson} onChange={event=>setProjectJson(event.target.value)} spellCheck={false}/></label><div className="project-json-actions"><button type="button" className="button button-outline" onClick={()=>void saveProjectData()} disabled={busy}><Save size={14}/> Save changes</button>{'userId' in opened&&<span>Cloud save uses revision checks; conflicting edits are not overwritten.</span>}</div><p>Schema v1 JSON; circuit/robot formats are not implemented in Phases 5 or 8.</p></section>}
  </div>;
}
