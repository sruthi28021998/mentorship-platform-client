'use client';
import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';

export default function LoginPage() {
  const router = useRouter();
  const [isSignup, setIsSignup] = useState(false);
  const [fullName, setFullName] = useState('');
  const [role, setRole] = useState<'mentor' | 'student'>('student');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    const { data, error } = isSignup
      ? await supabase.auth.signUp({
          email,
          password,
          options: { data: { full_name: fullName, role } },
        })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setError(error.message);
    if (!data.session) return setError('Confirm your email, then log in.');
    router.replace('/dashboard');
  };

  const input = 'w-full rounded bg-slate-700 px-3 py-2 outline-none focus:ring-2 focus:ring-blue-500';

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-900 p-4 text-slate-100">
      <form onSubmit={submit} className="w-full max-w-sm space-y-4 rounded-lg bg-slate-800 p-6">
        <h1 className="text-2xl font-bold">{isSignup ? 'Create account' : 'Log in'}</h1>
        {isSignup && (
          <>
            <input className={input} placeholder="Full name" value={fullName} onChange={(e) => setFullName(e.target.value)} required />
            <select className={input} value={role} onChange={(e) => setRole(e.target.value as 'mentor' | 'student')}>
              <option value="student">Student</option>
              <option value="mentor">Mentor</option>
            </select>
          </>
        )}
        <input className={input} type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required />
        <input className={input} type="password" placeholder="Password (min 6)" value={password} onChange={(e) => setPassword(e.target.value)} minLength={6} required />
        {error && <p className="text-sm text-red-400">{error}</p>}
        <button disabled={busy} className="w-full rounded bg-blue-600 py-2 font-semibold hover:bg-blue-500 disabled:opacity-50">
          {busy ? 'Please wait…' : isSignup ? 'Sign up' : 'Log in'}
        </button>
        <button type="button" onClick={() => setIsSignup(!isSignup)} className="w-full text-sm text-slate-400 hover:text-white">
          {isSignup ? 'Already have an account? Log in' : 'New here? Sign up'}
        </button>
      </form>
    </div>
  );
}