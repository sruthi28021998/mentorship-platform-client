'use client';
import { FormEvent, useEffect, useRef, useState } from 'react';
import type { Socket } from 'socket.io-client';
import { api } from '@/lib/api';
import type { ChatMessage } from '@/types';

type Props = { socket: Socket; sessionId: string; userId: string };

export default function Chat({ socket, sessionId, userId }: Props) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [text, setText] = useState('');
  const bottom = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const onMsg = (m: ChatMessage) =>
      setMessages((prev) => (prev.some((x) => x.id === m.id) ? prev : [...prev, m]));
    socket.on('chat-message', onMsg);

    api<ChatMessage[]>(`/api/sessions/${sessionId}/messages`)
      .then((history) =>
        setMessages((prev) => {
          const ids = new Set(prev.map((m) => m.id));
          return [...history.filter((h) => !ids.has(h.id)), ...prev];
        })
      )
      .catch(() => {});

    return () => {
      socket.off('chat-message', onMsg);
    };
  }, [socket, sessionId]);

  useEffect(() => {
    bottom.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!text.trim()) return;
    socket.emit('chat-message', { content: text });
    setText('');
  };

  return (
    <div className="flex min-h-200px flex-1 flex-col overflow-hidden rounded bg-slate-800">
      <div className="flex-1 space-y-2 overflow-y-auto p-3 text-sm">
        {messages.map((m) =>
          m.system ? (
            <p key={m.id} className="text-center text-xs text-slate-400">{m.content}</p>
          ) : (
            <div key={m.id} className={m.sender_id === userId ? 'text-right' : ''}>
              <div
                className={`inline-block max-w-[85%] rounded px-3 py-1.5 text-left ${
                  m.sender_id === userId ? 'bg-blue-600' : 'bg-slate-700'
                }`}
              >
                <p className="text-xs opacity-70">
                  {m.sender_name} ·{' '}
                  {new Date(m.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
                <p className="wrap-break-word">{m.content}</p>
              </div>
            </div>
          )
        )}
        <div ref={bottom} />
      </div>
      <form onSubmit={send} className="flex gap-2 border-t border-slate-700 p-2">
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
          className="flex-1 rounded bg-slate-700 px-3 py-1.5 text-sm outline-none"
        />
        <button className="rounded bg-blue-600 px-3 py-1.5 text-sm font-semibold hover:bg-blue-500">Send</button>
      </form>
    </div>
  );
}