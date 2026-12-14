'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from './supabase';
import { api } from './api';
import type { Profile } from '@/types';

export function useAuth() {
  const router = useRouter();
  const [user, setUser] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await supabase.auth.getSession();
      if (!data.session) return router.replace('/login');
      try {
        setUser(await api<Profile>('/api/me'));
      } catch {
        await supabase.auth.signOut();
        router.replace('/login');
        return;
      }
      setLoading(false);
    })();
  }, [router]);

  return { user, loading };
}