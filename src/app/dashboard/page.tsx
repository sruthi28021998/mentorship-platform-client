'use client';
import { FormEvent, useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/lib/useAuth';
import { api } from '@/lib/api';
import { supabase } from '@/lib/supabase';
import { LANGUAGES, type Session } from '@/types';

const badge: Record<string, string> = {
  scheduled: 'bg-yellow-600',
  active: 'bg-green-600',
  ended: 'bg-slate-600',
};

export default function Dashboard() {
  const router = useRouter();
  const { user, loading } = useAuth();
  const [sessions, setSessions] = useState<Session[]>([]);
  const [title, setTitle] = useState('');
  const [language, setLanguage] = useState('javascript');
  const [joinInput, setJoinInput] = useState('');
  const [error, setError] = useState('');

  const load = useCallback(() => {
    api<Session[]>('/api/sessions').then(setSessions).catch((e) => setError(e.message));
  }, []);

  useEffect(() => {
    if (user) load();
  }, [user, load]);

  const create = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const s = await api<Session>('/api/sessions', {
        method: 'POST',
        body: JSON.stringify({ title, language }),
      });
      router.push(`/session/${s.id}`);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const join = (e: FormEvent) => {
    e.preventDefault();
    const id = joinInput.trim().split('/').pop();
    if (id) router.push(`/session/${id}`);
  };

  const logout = async () => {
    await supabase.auth.signOut();
    router.replace('/login');
  };

  if (loading || !user) return <p className="p-8 text-slate-300">Loading…</p>;

  const input = 'rounded bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="min-h-screen bg-slate-900 p-6 text-slate-100">
      <div className="mx-auto max-w-3xl space-y-6">
        <header className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold">Hi, {user.full_name}</h1>
            <p className="text-sm capitalize text-slate-400">{user.role}</p>
          </div>
          <button onClick={logout} className="rounded bg-slate-700 px-3 py-1.5 text-sm hover:bg-slate-600">
            Log out
          </button>
        </header>

        {error && <p className="text-sm text-red-400">{error}</p>}

        {user.role === 'mentor' ? (
          <form onSubmit={create} className="flex flex-wrap gap-2 rounded-lg bg-slate-800 p-4">
            <input className={`${input} flex-1`} placeholder="Session title" value={title} onChange={(e) => setTitle(e.target.value)} required />
            <select className={input} value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
            </select>
            <button className="rounded bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500">Create session</button>
          </form>
        ) : (
          <form onSubmit={join} className="flex gap-2 rounded-lg bg-slate-800 p-4">
            <input className={`${input} flex-1`} placeholder="Paste session link or ID" value={joinInput} onChange={(e) => setJoinInput(e.target.value)} required />
            <button className="rounded bg-blue-600 px-4 py-2 font-semibold hover:bg-blue-500">Join</button>
          </form>
        )}

        <section className="space-y-2">
          <h2 className="font-semibold">Your sessions</h2>
          {sessions.length === 0 && <p className="text-sm text-slate-400">No sessions yet.</p>}
          {sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between rounded-lg bg-slate-800 p-3">
              <div>
                <p className="font-medium">{s.title}</p>
                <p className="text-xs text-slate-400">{s.language} · {new Date(s.created_at).toLocaleString()}</p>
              </div>
              <div className="flex items-center gap-3">
                <span className={`rounded px-2 py-0.5 text-xs ${badge[s.status]}`}>{s.status}</span>
                {s.status !== 'ended' && (
                  <Link href={`/session/${s.id}`} className="rounded bg-blue-600 px-3 py-1 text-sm hover:bg-blue-500">Open</Link>
                )}
              </div>
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}