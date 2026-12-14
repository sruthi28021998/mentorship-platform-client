'use client';

export default function ErrorPage({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-3 bg-slate-900 p-4 text-slate-100">
      <h1 className="text-xl font-bold">Something went wrong</h1>
      <p className="text-sm text-slate-400">{error.message}</p>
      <button onClick={reset} className="rounded bg-blue-600 px-4 py-2 hover:bg-blue-500">
        Try again
      </button>
    </div>
  );
}