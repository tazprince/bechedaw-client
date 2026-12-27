"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Search, Sparkles, ShieldCheck, ArrowRight } from "lucide-react";
import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import BechedawAssistant from "@/components/BechedawAssistant";
import { apiRequest } from "@/lib/api";

export default function HomePage() {
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/listings?limit=8", { auth: false });
        const items = Array.isArray(res) ? res : res?.listings || res?.data || [];
        if (active) setListings(items);
      } catch {
        if (active) setListings([]);
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  function handleQuickSearch(e) {
    e.preventDefault();
    const params = new URLSearchParams();
    if (query.trim()) params.set("q", query.trim());
    if (budget) params.set("maxPrice", budget);
    router.push(`/listings?${params.toString()}`);
  }

  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />

      {/* Asymmetric Editorial Hero */}
      <section className="mx-auto grid max-w-6xl gap-8 px-4 pb-12 pt-10 lg:grid-cols-12 lg:items-end">
        <div className="lg:col-span-7">
          <div className="inline-flex items-center gap-2 rounded-full border border-[#d49b27]/50 bg-[#d49b27]/15 px-3.5 py-1 text-[11px] font-bold uppercase tracking-widest text-[#13221c]">
            <Sparkles className="h-3.5 w-3.5 text-[#b84a27]" />
            Community Dispatch · 2026
          </div>

          <h1 className="mt-5 text-4xl font-black leading-[1.03] tracking-tight sm:text-6xl">
            Local finds,{" "}
            <span className="italic font-serif font-normal text-[#b84a27]">
              honest prices,
            </span>{" "}
            zero noise.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#13221c]/70 sm:text-base">
            Curated peer-to-peer marketplace backed by BetterAuth JWT RBAC, Stripe webhooks, and Gemini-assisted discovery.
          </p>

          <form
            onSubmit={handleQuickSearch}
            className="mt-6 flex flex-col gap-2 rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-2 shadow-sm sm:flex-row sm:items-center"
          >
            <div className="flex flex-1 items-center gap-2 px-3">
              <Search className="h-4 w-4 text-[#b84a27]" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="What are you hunting for?"
                className="w-full bg-transparent py-2 text-sm outline-none placeholder:text-[#13221c]/45"
              />
            </div>
            <input
              type="number"
              value={budget}
              onChange={(e) => setBudget(e.target.value)}
              placeholder="Max ৳"
              className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea] px-3 py-2 font-mono text-xs outline-none sm:w-28"
            />
            <button
              type="submit"
              className="rounded-2xl bg-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fffdf9] transition hover:bg-[#b84a27]"
            >
              Search
            </button>
          </form>
        </div>

        {/* Stacked Dispatch Card */}
        <div className="lg:col-span-5">
          <div className="rounded-[28px] border border-[#13221c] bg-[#13221c] p-6 text-[#fffdf9] shadow-[10px_10px_0px_#b84a27]">
            <div className="flex items-center justify-between text-[11px] uppercase tracking-widest text-[#f6f2ea]/70">
              <span>Live Ledger</span>
              <span className="inline-flex items-center gap-1 text-[#d49b27]">
                <ShieldCheck className="h-3.5 w-3.5" /> Verified
              </span>
            </div>
            <p className="mt-4 text-2xl font-black leading-snug">
              Every checkout locks price on the server before Stripe opens.
            </p>
            <div className="mt-6 flex items-center justify-between border-t border-white/15 pt-4 text-xs">
              <button
                type="button"
                onClick={() => setAssistantOpen(true)}
                className="font-bold text-[#d49b27] hover:underline"
              >
                Open AI Desk →
              </button>
              <Link href="/listings" className="inline-flex items-center gap-1 font-semibold">
                All drops <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Staggered Listings Wall */}
      <main className="mx-auto max-w-6xl px-4 pb-20">
        <div className="mb-6 flex items-end justify-between border-b border-[#e3dacb] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
              Freshly Approved
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight">Bazaar Wall</h2>
          </div>
          <Link href="/listings" className="text-xs font-bold underline underline-offset-4">
            Browse full catalog
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-72 animate-pulse rounded-[26px] bg-[#e3dacb]/60" />
            ))}
          </div>
        ) : listings.length ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item, i) => (
              <ListingCard key={item._id || item.id} listing={item} index={i} />
            ))}
          </div>
        ) : (
          <div className="rounded-[28px] border border-dashed border-[#13221c]/30 bg-[#fffdf9] p-12 text-center">
            <p className="text-base font-bold">No public listings yet</p>
            <p className="mt-1 text-xs text-[#13221c]/60">
              Seed MongoDB or approve a seller listing from the Admin Desk.
            </p>
          </div>
        )}
      </main>

      <BechedawAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  );
}