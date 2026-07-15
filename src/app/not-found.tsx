import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-[#09090b] px-6 text-center text-zinc-100">
      <p className="font-mono text-[10px] tracking-[0.35em] text-zinc-500 uppercase">404</p>
      <h1 className="mt-4 text-3xl font-semibold tracking-tight text-white">Page not found</h1>
      <p className="mt-3 max-w-md text-sm text-zinc-400">
        That route does not exist on this portfolio. Return to the introduction and continue
        exploring.
      </p>
      <Link
        href="/#intro"
        className="mt-8 inline-flex min-h-11 items-center justify-center border border-violet-400/40 bg-violet-500/10 px-6 text-sm text-zinc-50 transition-colors hover:border-violet-300/55 hover:bg-violet-500/15"
      >
        Back to portfolio
      </Link>
    </main>
  );
}
