import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { Session, User } from '@supabase/supabase-js';
import { supabase, supabaseConfigured } from './supabaseClient';

interface AuthContextValue {
  user: User | null;
  session: Session | null;
  loading: boolean;
  cloudConfigured: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, displayName: string) => Promise<boolean>;
  signOut: () => Promise<void>;
  requestPasswordReset: (email: string) => Promise<void>;
  updateDisplayName: (displayName: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session,setSession]=useState<Session|null>(null);
  const [loading,setLoading]=useState(Boolean(supabase));

  useEffect(()=>{
    if(!supabase){setLoading(false);return;}
    let active=true;
    void supabase.auth.getSession().then(({data,error})=>{
      if(!active)return;
      if(error){setLoading(false);return;}
      setSession(data.session);setLoading(false);
    });
    const {data:{subscription}}=supabase.auth.onAuthStateChange((_event,nextSession)=>{
      setSession(nextSession);setLoading(false);
    });
    return ()=>{active=false;subscription.unsubscribe();};
  },[]);

  const value=useMemo<AuthContextValue>(()=>({
    user:session?.user??null,
    session,
    loading,
    cloudConfigured:supabaseConfigured,
    async signIn(email,password){
      if(!supabase)throw new Error('Mode demo aktif. Atur konfigurasi Supabase untuk masuk.');
      const {error}=await supabase.auth.signInWithPassword({email:email.trim(),password});
      if(error)throw new Error('Tidak dapat masuk. Periksa kredensial atau koneksi, lalu coba lagi.');
    },
    async signUp(email,password,displayName){
      if(!supabase)throw new Error('Mode demo aktif. Atur konfigurasi Supabase untuk membuat akun.');
      const {data,error}=await supabase.auth.signUp({
        email:email.trim(),
        password,
        options:{data:{display_name:displayName.trim()},emailRedirectTo:`${window.location.origin}/account`},
      });
      if(error)throw new Error('Pendaftaran tidak berhasil. Periksa input dan coba kembali.');
      return !data.session;
    },
    async signOut(){
      if(!supabase) return;
      const {error}=await supabase.auth.signOut();
      if(error)throw new Error('Keluar gagal karena masalah koneksi. Coba lagi.');
    },
    async requestPasswordReset(email){
      if(!supabase)throw new Error('Mode demo aktif. Reset password memerlukan konfigurasi Supabase.');
      const {error}=await supabase.auth.resetPasswordForEmail(email.trim(),{redirectTo:`${window.location.origin}/account`});
      if(error)throw new Error('Email reset tidak dapat dikirim. Periksa alamat email dan koneksi.');
    },
    async updateDisplayName(displayName){
      if(!supabase||!session?.user)throw new Error('Akun cloud tidak aktif.');
      const {error}=await supabase.from('profiles').upsert({
        id:session.user.id,
        display_name:displayName.trim(),
        updated_at:new Date().toISOString(),
      });
      if(error)throw new Error('Profil tidak dapat disimpan. Coba lagi.');
    },
  }),[session,loading]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(){
  const context=useContext(AuthContext);
  if(!context)throw new Error('useAuth must be used inside AuthProvider.');
  return context;
}
