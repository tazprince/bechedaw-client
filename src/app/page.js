"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Search,
  Sparkles,
  ShieldCheck,
  ArrowRight,
  Laptop,
  Sofa,
  Car,
  BookOpen,
  Shirt,
  PlugZap,
  Layers,
  CheckCircle2,
} from "lucide-react";
import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import BechedawAssistant from "@/components/BechedawAssistant";
import { apiRequest } from "@/lib/api";

const FALLBACK_CATEGORIES = [
  { name: "Electronics", icon: Laptop },
  { name: "Furniture", icon: Sofa },
  { name: "Vehicles", icon: Car },
  { name: "Books", icon: BookOpen },
  { name: "Fashion", icon: Shirt },
  { name: "Home Appliances", icon: PlugZap },
];

const STEPS = [
  {
    step: "01",
    title: "Create your account",
    desc: "Register as a buyer or apply as a seller pending admin approval.",
  },
  {
    step: "02",
    title: "List or browse drops",
    desc: "Filter pre-owned gear by condition, price, category, and city.",
  },
  {
    step: "03",
    title: "Secure checkout",
    desc: "Server-locked totals verified directly before orders advance.",
  },
  {
    step: "04",
    title: "Confirm & review",
    desc: "Mark delivered once received and rate your seller once.",
  },
];

const BENEFITS = [
  "Verified Sellers",
  "Moderated Listings",
  "Secure Payments",
  "Community Reviews",
  "AI Shopping Assistant",
];

const TESTIMONIALS = [
  {
    quote: "Picked up a clean monitor in Dhaka with zero back-and-forth.",
    author: "Nafis R.",
    role: "Buyer",
  },
  {
    quote: "Approval flow keeps fake listings out and buyer trust high.",
    author: "Tanvir H.",
    role: "Verified Seller",
  },
  {
    quote: "AI Desk narrowed my budget search in seconds.",
    author: "Sadia M.",
    role: "Community Member",
  },
];

function getCategoryIcon(name = "") {
  const lower = String(name).toLowerCase();
  if (lower.includes("electron") || lower.includes("tech")) return Laptop;
  if (lower.includes("furn") || lower.includes("home & liv")) return Sofa;
  if (lower.includes("veh") || lower.includes("car") || lower.includes("bike")) return Car;
  if (lower.includes("book") || lower.includes("course")) return BookOpen;
  if (lower.includes("fash") || lower.includes("cloth")) return Shirt;
  if (lower.includes("applian")) return PlugZap;
  return Layers;
}

export default function HomePage() {
  const router = useRouter();
  const [listings, setListings] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [assistantOpen, setAssistantOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [budget, setBudget] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [listingsRes, categoriesRes] = await Promise.allSettled([
          apiRequest("/listings?limit=8", { auth: false }),
          apiRequest("/categories", { auth: false }),
        ]);

        if (!active) return;

        if (listingsRes.status === "fulfilled") {
          const raw = listingsRes.value;
          const items = Array.isArray(raw)
            ? raw
            : raw?.listings || raw?.items || raw?.data || [];
          setListings(items);
        } else {
          setListings([]);
        }

        if (categoriesRes.status === "fulfilled") {
          const rawCat = categoriesRes.value;
          const catList = Array.isArray(rawCat)
            ? rawCat
            : rawCat?.categories || rawCat?.items || rawCat?.data || [];
          setCategories(catList);
        } else {
          setCategories([]);
        }
      } catch {
        if (active) {
          setListings([]);
          setCategories([]);
        }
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
    if (budget && Number(budget) > 0) params.set("maxPrice", String(budget).trim());
    router.push(`/listings?${params.toString()}`);
  }

  const popularCategories = categories.length
    ? categories.map((cat) => ({
        key: cat._id || cat.id || cat.slug || cat.name,
        name: cat.name || cat.slug,
        href: `/listings?category=${encodeURIComponent(cat._id || cat.id || cat.slug)}`,
        Icon: getCategoryIcon(cat.name || cat.slug),
      }))
    : FALLBACK_CATEGORIES.map((cat) => ({
        key: cat.name,
        name: cat.name,
        href: `/listings?category=${encodeURIComponent(cat.name)}`,
        Icon: cat.icon,
      }));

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
            <span className="font-serif italic font-normal text-[#b84a27]">
              honest prices,
            </span>{" "}
            zero noise.
          </h1>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#13221c]/70 sm:text-base">
            Curated peer-to-peer marketplace backed by BetterAuth JWT RBAC,
            server-verified Stripe payments, and Gemini-assisted discovery.
          </p>

          <div className="mt-5 flex flex-wrap gap-3">
            <Link
              href="/register?role=seller"
              className="rounded-full bg-[#b84a27] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fffdf9] transition hover:bg-[#9c3c1e]"
            >
              Start Selling
            </Link>
            <Link
              href="/listings"
              className="rounded-full border border-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#13221c] transition hover:bg-[#13221c] hover:text-[#fffdf9]"
            >
              Explore Listings
            </Link>
          </div>

          <form
            onSubmit={handleQuickSearch}
            className="mt-5 flex flex-col gap-2 rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-2 shadow-sm sm:flex-row sm:items-center"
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
              min={1}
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
              <Link
                href="/listings"
                className="inline-flex items-center gap-1 font-semibold"
              >
                All drops <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-6xl px-4 pb-12">
        <div className="mb-4 flex items-end justify-between">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
              Departments
            </p>
            <h2 className="text-xl font-black tracking-tight">
              Popular Categories
            </h2>
          </div>
          <Link
            href="/categories"
            className="text-xs font-bold underline underline-offset-4"
          >
            View all
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {popularCategories.map(({ key, name, href, Icon }) => (
            <Link
              key={key}
              href={href}
              className="flex flex-col items-center justify-center gap-2 rounded-[22px] border border-[#e3dacb] bg-[#fffdf9] px-3 py-5 text-center transition hover:border-[#13221c]"
            >
              <Icon className="h-5 w-5 text-[#b84a27]" />
              <span className="text-xs font-bold">{name}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* Staggered Listings Wall */}
      <main className="mx-auto max-w-6xl px-4 pb-16">
        <div className="mb-6 flex items-end justify-between border-b border-[#e3dacb] pb-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
              Freshly Approved
            </p>
            <h2 className="mt-1 text-2xl font-black tracking-tight">
              Bazaar Wall
            </h2>
          </div>
          <Link
            href="/listings"
            className="text-xs font-bold underline underline-offset-4"
          >
            Browse full catalog
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-[26px] bg-[#e3dacb]/60"
              />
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

      {/* How Bechedaw.com Works */}
      <section className="mx-auto max-w-6xl px-4 pb-16">
        <div className="rounded-[32px] border border-[#e3dacb] bg-[#fffdf9] p-6 sm:p-8">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
            Workflow
          </p>
          <h2 className="mt-1 text-2xl font-black tracking-tight">
            How Bechedaw.com Works
          </h2>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 p-4"
              >
                <span className="font-mono text-xs font-black text-[#b84a27]">
                  {item.step}
                </span>
                <h3 className="mt-2 text-sm font-black">{item.title}</h3>
                <p className="mt-1 text-xs text-[#13221c]/70">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose + Testimonials + CTA */}
      <section className="mx-auto max-w-6xl space-y-10 px-4 pb-20">
        <div className="grid gap-6 lg:grid-cols-12">
          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 lg:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
              Trust Layer
            </p>
            <h2 className="mt-1 text-xl font-black">Why Choose Bechedaw.com?</h2>
            <ul className="mt-4 space-y-2.5 text-sm font-semibold">
              {BENEFITS.map((benefit) => (
                <li key={benefit} className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#b84a27]" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            {TESTIMONIALS.map((t) => (
              <div
                key={t.author}
                className="flex flex-col justify-between rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-5"
              >
                <p className="text-xs leading-relaxed text-[#13221c]/80">
                  &ldquo;{t.quote}&rdquo;
                </p>
                <div className="mt-4 border-t border-[#e3dacb] pt-3">
                  <p className="text-xs font-black">{t.author}</p>
                  <p className="text-[11px] text-[#13221c]/60">{t.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-4 rounded-[32px] border border-[#13221c] bg-[#13221c] p-7 text-[#fffdf9] sm:flex-row sm:items-center">
          <div>
            <h2 className="text-2xl font-black">Ready to clear your shelf?</h2>
            <p className="mt-1 text-xs text-[#f6f2ea]/75">
              Apply for seller approval and publish verified pre-owned listings.
            </p>
          </div>
          <Link
            href="/register?role=seller"
            className="rounded-full bg-[#d49b27] px-6 py-3 text-xs font-black uppercase tracking-wider text-[#13221c] transition hover:bg-[#e5ad38]"
          >
            Start Selling Today
          </Link>
        </div>
      </section>

      <BechedawAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  );
}