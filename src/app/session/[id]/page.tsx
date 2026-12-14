'use client';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import type { Socket } from 'socket.io-client';
import { useAuth } from '@/lib/useAuth';
import { api } from '@/lib/api';
import { connectSocket } from '@/lib/socket';
import CodeEditor from '@/components/CodeEditor';
import Chat from '@/components/Chat';
import VideoCall from '@/components/VideoCall';
import type { Session } from '@/types';

export default function SessionPage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { user, loading } = useAuth();
  const [session, setSession] = useState<Session | null>(null);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [joined, setJoined] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!user) return;
    let s: Socket | null = null;
    let active = true;

    (async () => {
      try {
        if (user.role === 'student') await api(`/api/sessions/${id}/join`, { method: 'POST' });
        const sess = await api<Session>(`/api/sessions/${id}`);
        if (!active) return;
        setSession(sess);

        s = await connectSocket();
        if (!active) return void s.disconnect();

        // Runs on first connect and on every reconnect (refresh / network drop)
        s.on('connect', () => {
          setJoined(false);
          s!.emit('join-session', { sessionId: id }, (res: { ok: boolean; error?: string }) => {
            if (res.ok) {
              setJoined(true);
              setError('');
            } else setError(res.error || 'Could not join session');
          });
        });
        s.on('disconnect', () => setJoined(false));
        s.on('session-status', ({ status }: { status: Session['status'] }) =>
          setSession((p) => (p ? { ...p, status } : p))
        );
        setSocket(s);
      } catch (e: any) {
        if (active) setError(e.message);
      }
    })();

    return () => {
      active = false;
      s?.disconnect();
    };
  }, [user, id]);

  const act = async (action: 'start' | 'end') => {
    try {
      await api(`/api/sessions/${id}/${action}`, { method: 'POST' });
      if (action === 'end') router.push('/dashboard');
    } catch (e: any) {
      setError(e.message);
    }
  };

  const copyLink = async () => {
    await navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  if (loading || !user) return <p className="p-8 text-slate-300">Loading…</p>;

  const ended = session?.status === 'ended';
  const ready = !!socket && joined && !ended;

  return (
    <div className="flex h-screen flex-col bg-slate-900 text-slate-100">
      <header className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-700 px-4 py-2">
        <div>
          <h1 className="font-semibold">{session?.title || 'Session'}</h1>
          <p className="text-xs text-slate-400">
            {session?.status} · {user.role} {!socket || joined ? '' : '· reconnecting…'}
          </p>
        </div>
        <div className="flex gap-2 text-sm">
          {user.role === 'mentor' && !ended && (
            <>
              <button onClick={copyLink} className="rounded bg-slate-700 px-3 py-1.5 hover:bg-slate-600">
                {copied ? 'Copied!' : 'Copy invite link'}
              </button>
              {session?.status === 'scheduled' && (
                <button onClick={() => act('start')} className="rounded bg-green-600 px-3 py-1.5 hover:bg-green-500">
                  Start
                </button>
              )}
              <button onClick={() => act('end')} className="rounded bg-red-600 px-3 py-1.5 hover:bg-red-500">
                End session
              </button>
            </>
          )}
          <button onClick={() => router.push('/dashboard')} className="rounded bg-slate-700 px-3 py-1.5 hover:bg-slate-600">
            Leave
          </button>
        </div>
      </header>

      {error && <p className="bg-red-900/50 px-4 py-2 text-sm text-red-300">{error}</p>}
      {ended && (
        <p className="bg-slate-800 px-4 py-3 text-center text-sm">
          This session has ended.{' '}
          <button onClick={() => router.push('/dashboard')} className="text-blue-400 underline">
            Back to dashboard
          </button>
        </p>
      )}

      {ready && (
        <main className="grid min-h-0 flex-1 grid-cols-1 gap-2 overflow-y-auto p-2 lg:grid-cols-3 lg:overflow-hidden">
          <div className="lg:col-span-2">
            <CodeEditor socket={socket!} />
          </div>
          <div className="flex min-h-0 flex-col gap-2">
            <VideoCall socket={socket!} />
            <Chat socket={socket!} sessionId={id} userId={user.id} />
          </div>
        </main>
      )}
    </div>
  );
}