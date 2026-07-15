"use client";

export default function Error({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#09090b] px-6 text-center text-zinc-100">
      <p className="font-mono text-[10px] tracking-[0.35em] text-zinc-500 uppercase">Error</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Something went wrong</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        Please try again. If the problem continues, refresh the page.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-8 inline-flex min-h-11 cursor-pointer items-center justify-center border border-white/15 px-6 text-sm text-zinc-100 transition-colors hover:border-violet-400/40 hover:text-white"
      >
        Try again
      </button>
    </main>
  );
}
