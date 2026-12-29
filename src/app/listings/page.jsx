"use client";

import { Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import Navbar from "@/components/Navbar";
import ListingCard from "@/components/ListingCard";
import BechedawAssistant from "@/components/BechedawAssistant";
import { apiRequest } from "@/lib/api";

function ListingsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const categoryFromUrl = searchParams.get("category") || "";
  const qFromUrl = searchParams.get("q") || "";
  const locationFromUrl = searchParams.get("location") || "";
  const minPriceFromUrl = searchParams.get("minPrice") || "";
  const maxPriceFromUrl = searchParams.get("maxPrice") || "";

  const [listings, setListings] = useState([]);
  const [categoryName, setCategoryName] = useState("");
  const [loading, setLoading] = useState(true);
  const [assistantOpen, setAssistantOpen] = useState(false);

  const [search, setSearch] = useState(qFromUrl);
  const [debouncedSearch, setDebouncedSearch] = useState(qFromUrl);
  const [location, setLocation] = useState(locationFromUrl);
  const [debouncedLocation, setDebouncedLocation] = useState(locationFromUrl);
  const [condition, setCondition] = useState("");
  const [minPrice, setMinPrice] = useState(minPriceFromUrl);
  const [maxPrice, setMaxPrice] = useState(maxPriceFromUrl);
  const [sort, setSort] = useState("newest");

  useEffect(() => {
    setSearch(qFromUrl);
    setDebouncedSearch(qFromUrl);
  }, [qFromUrl]);

  useEffect(() => {
    setLocation(locationFromUrl);
    setDebouncedLocation(locationFromUrl);
  }, [locationFromUrl]);

  useEffect(() => {
    setMinPrice(minPriceFromUrl);
  }, [minPriceFromUrl]);

  useEffect(() => {
    setMaxPrice(maxPriceFromUrl);
  }, [maxPriceFromUrl]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedLocation(location.trim());
    }, 300);
    return () => clearTimeout(timer);
  }, [location]);

  useEffect(() => {
    let active = true;
    (async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (categoryFromUrl.trim()) params.set("category", categoryFromUrl.trim());
        if (debouncedSearch) params.set("q", debouncedSearch);
        if (debouncedLocation) params.set("location", debouncedLocation);
        if (condition) params.set("condition", condition);
        if (minPrice !== "") params.set("minPrice", minPrice);
        if (maxPrice !== "") params.set("maxPrice", maxPrice);
        if (sort) params.set("sort", sort);

        const res = await apiRequest(`/listings?${params.toString()}`, {
          auth: false,
        });
        const items = Array.isArray(res)
          ? res
          : res?.listings || res?.items || res?.data || [];

        if (active) {
          setListings(items);
          const firstCat = items[0]?.category;
          if (categoryFromUrl && firstCat && typeof firstCat === "object") {
            setCategoryName(firstCat.name || "");
          } else if (!categoryFromUrl) {
            setCategoryName("");
          }
        }
      } catch {
        if (active) setListings([]);
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [
    categoryFromUrl,
    debouncedSearch,
    debouncedLocation,
    condition,
    minPrice,
    maxPrice,
    sort,
  ]);

  function clearCategory() {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("category");
    const qs = params.toString();
    router.push(qs ? `/listings?${qs}` : "/listings");
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />

      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm md:flex-row md:flex-wrap md:items-center">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search listings..."
              className="w-full rounded-lg border border-slate-300 py-2 pl-9 pr-3 text-sm outline-none focus:border-slate-900"
            />
          </div>

          <input
            type="text"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="Location..."
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-slate-900 md:w-44"
          />

          <select
            value={condition}
            onChange={(e) => setCondition(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="">All Conditions</option>
            <option value="new">New</option>
            <option value="like-new">Like New</option>
            <option value="used">Used</option>
            <option value="refurbished">Refurbished</option>
          </select>

          <input
            type="number"
            min="0"
            value={minPrice}
            onChange={(e) => setMinPrice(e.target.value)}
            placeholder="Min BDT"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm md:w-32"
          />

          <input
            type="number"
            min="0"
            value={maxPrice}
            onChange={(e) => setMaxPrice(e.target.value)}
            placeholder="Max BDT"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm md:w-32"
          />

          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-2 text-sm"
          >
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="views_desc">Most Viewed</option>
          </select>
        </div>

        {categoryFromUrl ? (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs font-bold text-slate-900">
            <span>Category filter: {categoryName || categoryFromUrl}</span>
            <button
              type="button"
              onClick={clearCategory}
              className="inline-flex items-center gap-1 rounded-full bg-white px-3 py-1 text-slate-800 shadow-sm hover:bg-slate-100"
            >
              <X className="h-3.5 w-3.5" />
              Clear category
            </button>
          </div>
        ) : null}

        {loading ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <div
                key={i}
                className="h-72 animate-pulse rounded-2xl bg-slate-200"
              />
            ))}
          </div>
        ) : listings.length ? (
          <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {listings.map((item) => (
              <ListingCard key={item._id || item.id} listing={item} />
            ))}
          </div>
        ) : (
          <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-10 text-center text-sm text-slate-500">
            No matching listings found.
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

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 p-8 text-sm text-slate-500">
          Loading listings...
        </div>
      }
    >
      <ListingsContent />
    </Suspense>
  );
}