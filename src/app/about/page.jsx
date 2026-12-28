import Link from "next/link";
import { ShieldCheck, Layers, Sparkles } from "lucide-react";
import Navbar from "@/components/Navbar";

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[#f6f2ea]/40">
      <Navbar />

      <main className="mx-auto max-w-5xl space-y-10 px-4 py-12">
        <section className="rounded-[32px] border border-[#e3dacb] bg-[#fffdf9] p-8 sm:p-10">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
            About Bechedaw.com
          </p>
          <h1 className="mt-2 text-3xl font-black tracking-tight sm:text-5xl">
            Built for local pre-owned trade without the chaos.
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-relaxed text-[#13221c]/75">
            Bechedaw.com brings verified sellers, moderated listings, server-checked
            payments, and AI-assisted discovery into one structured marketplace.
          </p>
        </section>

        <section className="grid gap-5 md:grid-cols-3">
          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <ShieldCheck className="h-5 w-5 text-[#b84a27]" />
            <h2 className="mt-3 text-base font-black">Verified Sellers</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13221c]/70">
              Seller applications go through admin review before publishing inventory.
            </p>
          </div>
          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <Layers className="h-5 w-5 text-[#b84a27]" />
            <h2 className="mt-3 text-base font-black">Moderated Catalog</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13221c]/70">
              Every listing is checked for condition accuracy, pricing, and category fit.
            </p>
          </div>
          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <Sparkles className="h-5 w-5 text-[#b84a27]" />
            <h2 className="mt-3 text-base font-black">AI Discovery</h2>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13221c]/70">
              Bechedaw Assistant surfaces real catalog matches within your budget.
            </p>
          </div>
        </section>

        <div className="flex flex-wrap gap-3">
          <Link
            href="/listings"
            className="rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fffdf9] hover:bg-[#b84a27]"
          >
            Explore Listings
          </Link>
          <Link
            href="/contact"
            className="rounded-full border border-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider hover:bg-[#fffdf9]"
          >
            Contact Support
          </Link>
        </div>
      </main>
    </div>
  );
}