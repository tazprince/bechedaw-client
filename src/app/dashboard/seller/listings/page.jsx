"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Trash2, Plus, AlertTriangle, X } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { SELLER_NAV } from "@/lib/dashboardNav";

function SellerListingsContent() {
  const { notify } = useToast();
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");
  const [targetListing, setTargetListing] = useState(null);

  async function loadData() {
    setLoading(true);
    try {
      const [meRes, listRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/listings?mine=true"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (listRes.status === "fulfilled") {
        const raw = listRes.value;
        setListings(
          Array.isArray(raw) ? raw : raw?.listings || raw?.items || raw?.data || []
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function confirmDelete() {
    if (!targetListing) return;
    const id = targetListing._id || targetListing.id;
    setBusyId(id);
    setNotice("");
    try {
      const res = await apiRequest(`/listings/${id}`, { method: "DELETE" });
      const msg = res?.archived
        ? "Listing has existing orders, so it was archived to protect order history."
        : "Listing deleted.";
      setNotice(msg);
      notify(msg, "success");
      setTargetListing(null);
      await loadData();
    } catch (err) {
      const msg = err?.message || "Could not delete listing.";
      setNotice(msg);
      notify(msg, "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="My Listings"
      subtitle="Manage your active, pending, and archived listings."
      role="seller"
      userProfile={profile}
      navItems={SELLER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Listings ({listings.length})</h2>
          <Link
            href="/dashboard/seller/listings/create"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#13221c] px-4 py-2 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27]"
          >
            <Plus className="h-3.5 w-3.5" />
            Create Listing
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : listings.length ? (
          <div className="mt-4 space-y-2.5">
            {listings.map((item) => {
              const id = item._id || item.id;
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">{item.title}</p>
                    <p className="text-[#13221c]/65">
                      ৳{Number(item.price || 0).toLocaleString()} · Views:{" "}
                      {item.views ?? item.viewCount ?? 0} ·{" "}
                      {item.createdAt
                        ? new Date(item.createdAt).toLocaleDateString()
                        : ""}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="rounded-full bg-[#f6f2ea] px-2.5 py-1 font-bold uppercase">
                      {item.status || "pending"}
                    </span>
                    <Link
                      href={`/dashboard/seller/listings/${id}/edit`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => setTargetListing(item)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No listings yet.</p>
        )}
      </div>

      {/* Delete Confirmation Dialog */}
      {targetListing ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#13221c]/55 p-4 backdrop-blur-[2px]"
          onClick={() => !busyId && setTargetListing(null)}
        >
          <div
            className="w-full max-w-md rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-red-50 text-red-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setTargetListing(null)}
                className="rounded-full border border-[#e3dacb] p-1.5 text-[#13221c]/70 hover:text-[#13221c]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3 className="mt-4 text-lg font-black text-[#13221c]">
              Delete this listing?
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-[#13221c]/75">
              You are about to remove{" "}
              <span className="font-bold text-[#13221c]">
                “{targetListing.title}”
              </span>
              . If this listing already has orders, it will be automatically
              archived instead of losing order history.
            </p>

            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={() => setTargetListing(null)}
                className="rounded-full border border-[#e3dacb] px-4 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea] disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={Boolean(busyId)}
                onClick={confirmDelete}
                className="inline-flex items-center gap-1.5 rounded-full bg-red-700 px-5 py-2 text-xs font-bold text-white hover:bg-red-800 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {busyId ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </DashShell>
  );
}

export default function SellerListingsPage() {
  return (
    <AuthGuard allowedRoles={["seller", "admin"]}>
      <SellerListingsContent />
    </AuthGuard>
  );
}