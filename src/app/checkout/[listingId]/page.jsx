"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Lock, ShieldAlert } from "lucide-react";
import Navbar from "@/components/Navbar";
import AuthGuard from "@/components/AuthGuard";
import { apiRequest } from "@/lib/api";

function CheckoutContent() {
  const { listingId } = useParams();

  const [listing, setListing] = useState(null);
  const [loadingListing, setLoadingListing] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Dhaka");
  const [addressLine, setAddressLine] = useState("");

  useEffect(() => {
    if (!listingId) return;
    let active = true;

    (async () => {
      try {
        const res = await apiRequest(`/listings/${listingId}`, { auth: false });
        const item = res?.listing || res?.data || res;
        if (active) setListing(item || null);
      } catch (err) {
        if (active) setError(err.message || "Could not load listing");
      } finally {
        if (active) setLoadingListing(false);
      }
    })();

    return () => {
      active = false;
    };
  }, [listingId]);

  async function handleCheckout(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);

    try {
      const res = await apiRequest("/orders/checkout", {
        method: "POST",
        body: {
          listingId,
          shippingAddress: {
            fullName: fullName.trim(),
            phone: phone.trim(),
            city: city.trim(),
            addressLine: addressLine.trim(),
          },
        },
      });

      const checkoutUrl = res?.url || res?.checkoutUrl || res?.sessionUrl;
      if (!checkoutUrl) {
        throw new Error("Stripe checkout URL was not returned by server.");
      }

      window.location.href = checkoutUrl;
    } catch (err) {
      setError(err.message || "Checkout failed");
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar />

      <main className="mx-auto max-w-4xl px-4 pb-20 pt-8">
        <Link
          href={`/listings/${listingId}`}
          className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#13221c]/70 hover:text-[#b84a27]"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Listing
        </Link>

        <div className="mt-5 grid gap-6 md:grid-cols-12">
          {/* Shipping Form */}
          <form
            onSubmit={handleCheckout}
            className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 md:col-span-7"
          >
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
                Step 1 · Dispatch Details
              </p>
              <h1 className="mt-1 text-2xl font-black">Confirm Delivery</h1>
            </div>

            {error ? (
              <div className="flex items-start gap-2 rounded-2xl border border-red-200 bg-red-50 p-3 text-xs font-medium text-red-700">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{error}</span>
              </div>
            ) : null}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
                Recipient Name
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nafis Rahman"
                className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
              />
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
                  Phone
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
                  City
                </label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
                Street Address
              </label>
              <textarea
                rows={3}
                required
                value={addressLine}
                onChange={(e) => setAddressLine(e.target.value)}
                placeholder="House, road, block, landmark..."
                className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
              />
            </div>

            <button
              type="submit"
              disabled={submitting || loadingListing || !listing}
              className="flex w-full items-center justify-center gap-2 rounded-2xl bg-[#b84a27] px-5 py-3.5 text-sm font-bold text-[#fffdf9] transition hover:bg-[#9c3c1e] disabled:opacity-60"
            >
              <Lock className="h-4 w-4" />
              {submitting ? "Opening Stripe..." : "Proceed to Stripe Test Checkout"}
            </button>
          </form>

          {/* Order Ledger */}
          <aside className="h-fit rounded-[28px] border border-[#13221c] bg-[#13221c] p-6 text-[#fffdf9] shadow-[8px_8px_0px_#d49b27] md:col-span-5">
            <p className="text-[11px] font-bold uppercase tracking-widest text-[#d49b27]">
              Order Summary
            </p>

            {loadingListing ? (
              <div className="mt-4 h-28 animate-pulse rounded-2xl bg-white/10" />
            ) : listing ? (
              <>
                <h2 className="mt-3 text-lg font-extrabold">{listing.title}</h2>
                <p className="mt-1 text-xs text-[#f6f2ea]/70">
                  Condition: {listing.condition || "used"} · {listing.location || "BD"}
                </p>

                <div className="mt-6 space-y-2 border-t border-white/15 pt-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-[#f6f2ea]/70">Item Price</span>
                    <span className="font-mono font-bold">
                      ৳{Number(listing.price || 0).toLocaleString()}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#f6f2ea]/70">Gateway</span>
                    <span className="font-semibold text-[#d49b27]">Stripe</span>
                  </div>
                </div>
              </>
            ) : (
              <p className="mt-3 text-xs text-red-300">Listing not found.</p>
            )}
          </aside>
        </div>
      </main>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard>
      <CheckoutContent />
    </AuthGuard>
  );
}