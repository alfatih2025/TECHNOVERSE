import { useEffect, useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '../../features/auth/supabaseClient';
import { useAuth } from '../../features/auth/AuthProvider';
import { loadLearningProgress, saveLearningProgress } from '../../features/learning/services/learningProgressStorage';
import { acceptCloudProgressSync, mergeLearningProgress } from '../../features/learning/services/cloudProgressRepository';

const achievementNames:Record<string,string>={'first-lesson':'Langkah Pertama','five-lessons':'Tekun Belajar'};

export function AccountPage(){
  const auth=useAuth();
  const [formMode,setFormMode]=useState<'sign-in'|'sign-up'>('sign-in');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [displayName,setDisplayName]=useState('');
  const [profileName,setProfileName]=useState('');
  const [achievements,setAchievements]=useState<string[]>([]);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState('');
  const [error,setError]=useState('');

  useEffect(()=>{
    if(!auth.user||!supabase)return;
    let active=true;
    void Promise.all([
      supabase.from('profiles').select('display_name').eq('id',auth.user.id).maybeSingle(),
      supabase.from('user_achievements').select('achievement_id').eq('user_id',auth.user.id),
    ]).then(([profileResult,awardResult])=>{
      if(!active)return;
      if(profileResult.error||awardResult.error){setError('Data profil atau achievement belum tersedia. Periksa apakah migrasi Phase 8 sudah diterapkan.');return;}
      if(profileResult.data?.display_name)setProfileName(profileResult.data.display_name);
      if(awardResult.data)setAchievements(awardResult.data.map(row=>row.achievement_id));
    });
    return()=>{active=false;};
  },[auth.user?.id]);

  const submitAuth=async(event:FormEvent)=>{
    event.preventDefault();setBusy(true);setError('');setMessage('');
    try{
      if(formMode==='sign-in')await auth.signIn(email,password);
      else{
        if(password.length<8)throw new Error('Gunakan kata sandi minimal 8 karakter.');
        const needsConfirmation=await auth.signUp(email,password,displayName);
        setMessage(needsConfirmation?'Akun dibuat. Periksa email untuk mengonfirmasi pendaftaran.':'Akun berhasil dibuat dan sesi dimulai.');
      }
    }catch(caught){setError(caught instanceof Error?caught.message:'Permintaan akun gagal.');}
    finally{setBusy(false);}
  };

  const resetPassword=async()=>{
    if(!email.trim()){setError('Masukkan email akun terlebih dahulu.');return;}
    setBusy(true);setError('');setMessage('');
    try{await auth.requestPasswordReset(email);setMessage('Jika email dapat digunakan, instruksi reset akan dikirim.');}
    catch(caught){setError(caught instanceof Error?caught.message:'Permintaan reset gagal.');}
    finally{setBusy(false);}
  };

  const saveProfile=async()=>{
    setBusy(true);setError('');setMessage('');
    try{await auth.updateDisplayName(profileName);setMessage('Nama profil diperbarui.');}
    catch(caught){setError(caught instanceof Error?caught.message:'Profil tidak dapat disimpan.');}
    finally{setBusy(false);}
  };

  const importProgress=async()=>{
    if(!auth.user)return;
    if(!window.confirm('Gabungkan progres lokal perangkat ini dengan progres cloud? Data lokal akan dipertahankan, dan status selesai tidak diturunkan. Sinkronisasi otomatis berikutnya baru aktif setelah persetujuan ini.'))return;
    setBusy(true);setError('');setMessage('');
    try{
      const merged=await mergeLearningProgress(auth.user.id,loadLearningProgress());
      saveLearningProgress(merged);
      acceptCloudProgressSync(auth.user.id);
      window.dispatchEvent(new CustomEvent('technoverse:learning-progress-imported'));
      setMessage('Progres lokal dan cloud digabungkan. Data lokal tetap tersimpan; sinkronisasi selanjutnya aktif.');
    }catch(caught){setError(caught instanceof Error?caught.message:'Progres tidak dapat digabungkan.');}
    finally{setBusy(false);}
  };

  if(auth.loading)return <div className="account-page"><p>Memeriksa sesi…</p></div>;

  return <div className="account-page">
    <header className="account-header"><span className="eyebrow">ACCOUNT · PHASE 8</span><h1>Akun dan penyimpanan.</h1><p>Materi tetap bisa dipelajari tanpa akun. Progress perangkat hanya berpindah ke cloud setelah Anda menyetujuinya.</p></header>
    {!auth.cloudConfigured&&<div className="cloud-notice"><strong>Demo lokal aktif</strong><span>Supabase belum dikonfigurasi. Progres dan proyek tersimpan di perangkat ini; form akun cloud dinonaktifkan.</span><Link to="/projects">Buka proyek lokal</Link></div>}
    {!auth.user&&auth.cloudConfigured&&<form className="account-card" onSubmit={submitAuth}>
      <div className="account-mode-tabs"><button type="button" className={formMode==='sign-in'?'active':''} onClick={()=>setFormMode('sign-in')}>Masuk</button><button type="button" className={formMode==='sign-up'?'active':''} onClick={()=>setFormMode('sign-up')}>Buat akun</button></div>
      {formMode==='sign-up'&&<label>Nama tampilan<input value={displayName} onChange={e=>setDisplayName(e.target.value)} maxLength={80} autoComplete="name" required/></label>}
      <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" required/></label>
      <label>Kata sandi<input type="password" value={password} onChange={e=>setPassword(e.target.value)} autoComplete={formMode==='sign-in'?'current-password':'new-password'} minLength={8} required/></label>
      <button className="button button-primary" disabled={busy}>{busy?'Memproses…':formMode==='sign-in'?'Masuk':'Daftar dengan email'}</button>
      {formMode==='sign-in'&&<button type="button" className="password-reset" onClick={()=>void resetPassword()} disabled={busy}>Kirim instruksi reset kata sandi</button>}
      <p className="account-privacy">Kredensial ditangani Supabase Auth. TECHNOVERSE tidak mencatat password atau token.</p>
    </form>}
    {auth.user&&<section className="account-card"><div className="account-status"><span className="online-indicator"><i/> Terhubung</span><strong>{auth.user.email}</strong></div><label>Nama tampilan<input value={profileName} onChange={e=>setProfileName(e.target.value)} maxLength={80} placeholder={auth.user.user_metadata.display_name??'Nama tampilan'}/></label><div className="account-actions"><button className="button button-outline" type="button" onClick={saveProfile} disabled={busy}>Simpan profil</button><button className="button button-outline" type="button" onClick={importProgress} disabled={busy}>Gabungkan progres lokal ke cloud</button><button className="button button-outline" type="button" onClick={()=>void auth.signOut().catch(caught=>setError(caught instanceof Error?caught.message:'Tidak dapat keluar.'))}>Keluar</button></div><h2>Achievements</h2>{achievements.length?<ul className="achievement-list">{achievements.map(id=><li key={id}>{achievementNames[id]??id}</li>)}</ul>:<p className="muted-copy">Belum ada achievement. Penghargaan didasarkan pada progres tersimpan di database.</p>}</section>}
    {(error||message)&&<div className={error?'account-error':'account-message'} role="status">{error||message}</div>}
    <div className="account-storage-note"><strong>Privasi dan penyimpanan</strong><p>Mode lokal menyimpan data pada browser/perangkat ini. Mode cloud menggunakan baris yang dibatasi RLS untuk akun aktif. Data lokal tidak dihapus setelah login atau import.</p></div>
  </div>;
}
