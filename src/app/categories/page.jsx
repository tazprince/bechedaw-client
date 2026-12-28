"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Layers } from "lucide-react";
import Navbar from "@/components/Navbar";
import BechedawAssistant from "@/components/BechedawAssistant";
import { apiRequest } from "@/lib/api";

export default function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError("");

      try {
        const res = await apiRequest("/categories", { auth: false });
        const list = Array.isArray(res)
          ? res
          : res?.categories || res?.data || [];
        if (active) {
          setCategories(list);
        }
      } catch (err) {
        if (active) {
          setError(err?.message || "Could not load categories.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="min-h-screen bg-[#f6f2ea]/40">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />

      <main className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-[#b84a27]">
              Bechedaw Directory
            </p>
            <h1 className="mt-1 text-3xl font-black text-[#13221c]">
              Categories
            </h1>
          </div>
          <Link
            href="/listings"
            className="rounded-full border border-[#e3dacb] bg-[#fffdf9] px-4 py-2 text-xs font-bold text-[#13221c] hover:border-[#13221c]"
          >
            Browse All Listings
          </Link>
        </div>

        {error ? (
          <div className="mt-6 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className="h-28 animate-pulse rounded-[24px] border border-[#e3dacb] bg-[#fffdf9]"
              />
            ))}
          </div>
        ) : categories.length ? (
          <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {categories.map((cat) => {
              const id = cat._id || cat.id;
              const slugOrId = cat.slug || id;
              return (
                <Link
                  key={id}
                  href={`/listings?category=${encodeURIComponent(id)}`}
                  className="group rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5 transition hover:border-[#13221c]"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-2xl bg-[#f6f2ea] text-[#b84a27]">
                      <Layers className="h-5 w-5" />
                    </span>
                    <ArrowUpRight className="h-4 w-4 text-[#13221c]/50 transition group-hover:text-[#b84a27]" />
                  </div>
                  <h2 className="mt-4 text-lg font-black text-[#13221c]">
                    {cat.name || slugOrId}
                  </h2>
                  {cat.description ? (
                    <p className="mt-1 line-clamp-2 text-xs text-[#13221c]/65">
                      {cat.description}
                    </p>
                  ) : null}
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="mt-6 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-8 text-center">
            <p className="text-sm font-bold text-[#13221c]">
              No categories found yet.
            </p>
            <p className="mt-1 text-xs text-[#13221c]/65">
              Create categories from Admin → Manage Categories or seed the database.
            </p>
          </div>
        )}
      </main>

      <BechedawAssistant
        open={assistantOpen}
        onClose={() => setAssistantOpen(false)}
      />
    </div>
  );
}