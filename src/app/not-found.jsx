import Link from "next/link";
import { ArrowLeft, Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-2xl items-center px-4 py-16">
      <div className="w-full rounded-[32px] border border-[#13221c] bg-[#fffdf9] p-8 text-center shadow-[10px_10px_0px_#d49b27] sm:p-12">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-[#13221c] text-[#d49b27]">
          <Compass className="h-6 w-6" />
        </div>
        <p className="mt-5 font-mono text-xs font-black uppercase tracking-widest text-[#b84a27]">
          Error 404
        </p>
        <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-4xl">
          This shelf is empty.
        </h1>
        <p className="mt-3 text-sm text-[#13221c]/70">
          The listing or page you requested may have been moved, sold, or never existed.
        </p>
        <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fffdf9] transition hover:bg-[#b84a27]"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Return Home
          </Link>
          <Link
            href="/listings"
            className="rounded-full border border-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#13221c] transition hover:bg-[#f6f2ea]"
          >
            Browse Listings
          </Link>
        </div>
      </div>
    </main>
  );
}