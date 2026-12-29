"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MapPin, ShieldCheck, ShoppingBag, Sparkles, Tag } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import Navbar from "@/components/Navbar";
import BechedawAssistant from "@/components/BechedawAssistant";
import { apiRequest } from "@/lib/api";

function ListingDetailContent() {
  const { id } = useParams();
  const router = useRouter();

  const [listing, setListing] = useState(null);
  const [activeImg, setActiveImg] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [assistantOpen, setAssistantOpen] = useState(false);

  useEffect(() => {
    if (!id) return;
    let active = true;

    (async () => {
      setLoading(true);
      setError("");
      try {
        const res = await apiRequest(`/listings/${id}`);
        const item = res?.listing || res?.data || res;
        if (active) setListing(item || null);
      } catch (err) {
        if (active) setError(err.message || "Listing not found");
      } finally {
        if (active) setLoading(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [id]);

  const images =
    Array.isArray(listing?.images) && listing.images.length
      ? listing.images
      : ["https://placehold.co/900x640/ebe4d6/13221c?text=Bechedaw+Listing"];

  const isUnavailable =
    listing?.status === "sold" || listing?.status === "archived";

  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar onOpenAssistant={() => setAssistantOpen(true)} />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <Link
          href="/listings"
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#13221c]/70 hover:text-[#b84a27]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Bazaar
        </Link>

        {loading ? (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="h-[420px] animate-pulse rounded-[28px] bg-[#e3dacb]/70 lg:col-span-7" />
            <div className="h-[340px] animate-pulse rounded-[28px] bg-[#e3dacb]/70 lg:col-span-5" />
          </div>
        ) : error || !listing ? (
          <div className="mt-8 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-12 text-center">
            <h1 className="text-2xl font-black">Listing unavailable</h1>
            <p className="mt-2 text-sm text-[#13221c]/65">{error}</p>
            <Link
              href="/listings"
              className="mt-6 inline-flex rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold uppercase tracking-wider text-[#fffdf9]"
            >
              Browse other drops
            </Link>
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            {/* Gallery */}
            <div className="space-y-3 lg:col-span-7">
              <div className="overflow-hidden rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-2.5">
                <img
                  src={images[activeImg] || images[0]}
                  alt={listing.title}
                  className="h-[400px] w-full rounded-[22px] object-cover bg-[#ebe4d6]"
                />
              </div>

              {images.length > 1 ? (
                <div className="flex gap-2.5 overflow-x-auto pb-1">
                  {images.map((src, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveImg(idx)}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-2xl border-2 transition ${
                        activeImg === idx ? "border-[#b84a27]" : "border-[#e3dacb] opacity-75"
                      }`}
                    >
                      <img src={src} alt="" className="h-full w-full object-cover" />
                    </button>
                  ))}
                </div>
              ) : null}
            </div>

            {/* Details & Buy Box */}
            <div className="lg:col-span-5">
              <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 shadow-sm">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f6f2ea] px-3 py-1 text-[11px] font-bold uppercase tracking-wider">
                    <Tag className="h-3 w-3 text-[#b84a27]" />
                    {listing.condition || "used"}
                  </span>
                  <span className="rounded-full border border-[#e3dacb] px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-[#13221c]/70">
                    {listing.status || "active"}
                  </span>
                </div>

                <h1 className="mt-4 text-3xl font-black tracking-tight">
                  {listing.title}
                </h1>

                <p className="mt-3 font-mono text-3xl font-bold tabular-nums text-[#b84a27]">
                  ৳{Number(listing.price || 0).toLocaleString()}
                </p>

                <div className="mt-4 flex items-center gap-2 text-xs font-medium text-[#13221c]/65">
                  <MapPin className="h-4 w-4 text-[#b84a27]" />
                  <span>{listing.location || "Bangladesh"}</span>
                </div>

                <p className="mt-5 border-t border-dashed border-[#e3dacb] pt-4 text-sm leading-relaxed text-[#13221c]/80">
                  {listing.description || "No extra description provided."}
                </p>

                <div className="mt-6 space-y-2.5">
                  <button
                    type="button"
                    disabled={isUnavailable}
                    onClick={() => router.push(`/checkout/${listing._id || listing.id}`)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#13221c] px-5 py-3.5 text-sm font-bold text-[#fffdf9] transition hover:bg-[#b84a27] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    {isUnavailable ? "Sold / Unavailable" : "Buy Now with Stripe"}
                  </button>

                  <button
                    type="button"
                    onClick={() => setAssistantOpen(true)}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl border border-[#e3dacb] bg-[#f6f2ea] px-5 py-3 text-xs font-bold text-[#13221c] hover:border-[#b84a27]/50"
                  >
                    <Sparkles className="h-4 w-4 text-[#b84a27]" />
                    Ask AI about this item
                  </button>
                </div>

                <div className="mt-5 flex items-center gap-2 rounded-2xl bg-[#13221c] p-3.5 text-xs text-[#f6f2ea]">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-[#d49b27]" />
                  <span>Final amount is verified from MongoDB on checkout.</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <BechedawAssistant open={assistantOpen} onClose={() => setAssistantOpen(false)} />
    </div>
  );
}

export default function ListingDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-4xl px-4 py-12">
          <div className="h-36 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
        </div>
      }
    >
      <AuthGuard allowedRoles={["buyer", "user", "seller", "admin"]}>
        <ListingDetailContent />
      </AuthGuard>
    </Suspense>
  );
}