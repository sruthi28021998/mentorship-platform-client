'use client';
import { useEffect, useRef, useState } from 'react';
import Editor from '@monaco-editor/react';
import type { Socket } from 'socket.io-client';
import { LANGUAGES } from '@/types';

export default function CodeEditor({ socket }: { socket: Socket }) {
  const [code, setCode] = useState('');
  const [language, setLanguage] = useState('javascript');
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const onInit = (d: { code: string; language: string }) => {
      setCode(d.code);
      setLanguage(d.language);
    };
    const onUpdate = (d: { code: string }) => setCode(d.code);
    const onLang = (d: { language: string }) => setLanguage(d.language);

    socket.on('code-init', onInit);
    socket.on('code-update', onUpdate);
    socket.on('language-update', onLang);
    socket.emit('request-code');

    return () => {
      socket.off('code-init', onInit);
      socket.off('code-update', onUpdate);
      socket.off('language-update', onLang);
      if (timer.current) clearTimeout(timer.current);
    };
  }, [socket]);

  // Throttle: at most one emit per 120ms, always sending the latest value
  const onChange = (value?: string) => {
    const v = value ?? '';
    setCode(v);
    pending.current = v;
    if (timer.current) return;
    timer.current = setTimeout(() => {
      socket.emit('code-change', { code: pending.current });
      timer.current = null;
    }, 120);
  };

  const changeLanguage = (l: string) => {
    setLanguage(l);
    socket.emit('language-change', { language: l });
  };

  return (
    <div className="flex h-full min-h-400px flex-col overflow-hidden rounded bg-slate-800">
      <div className="flex items-center justify-between border-b border-slate-700 px-3 py-1.5 text-sm">
        <span className="text-slate-400">Shared editor</span>
        <select
          value={language}
          onChange={(e) => changeLanguage(e.target.value)}
          className="rounded bg-slate-700 px-2 py-1"
        >
          {LANGUAGES.map((l) => <option key={l}>{l}</option>)}
        </select>
      </div>
      <div className="min-h-0 flex-1">
        <Editor
          height="100%"
          theme="vs-dark"
          language={language}
          value={code}
          onChange={onChange}
          options={{ minimap: { enabled: false }, fontSize: 14, automaticLayout: true }}
        />
      </div>
    </div>
  );
}