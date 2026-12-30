"use client";

import { useEffect, useMemo, useState } from "react";
import {
  Search,
  Sparkles,
  CheckCircle2,
  XCircle,
  Trash2,
  ImageOff,
} from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function getListingThumbnail(item) {
  if (Array.isArray(item?.images)) {
    const firstValid = item.images.find(
      (src) => typeof src === "string" && src.trim().length > 0
    );
    if (firstValid) return firstValid.trim();
  }
  if (typeof item?.image === "string" && item.image.trim()) {
    return item.image.trim();
  }
  if (typeof item?.thumbnail === "string" && item.thumbnail.trim()) {
    return item.thumbnail.trim();
  }
  return "";
}

function ListingThumb({ src, alt }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        aria-label="No image available"
        className="flex h-14 w-14 shrink-0 items-center justify-center rounded-xl border border-[#e3dacb] bg-[#f6f2ea] text-[#13221c]/45"
      >
        <ImageOff className="h-4 w-4" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt || "Listing thumbnail"}
      loading="lazy"
      onError={() => setFailed(true)}
      className="h-14 w-14 shrink-0 rounded-xl border border-[#e3dacb] bg-[#f6f2ea] object-cover"
    />
  );
}

function AdminListingsContent() {
  const [profile, setProfile] = useState(null);
  const [listings, setListings] = useState([]);
  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState("newest");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadListings() {
    setLoading(true);
    try {
      const [meRes, listRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/admin/listings"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (listRes.status === "fulfilled") {
        const raw = listRes.value;
        setListings(Array.isArray(raw) ? raw : raw?.listings || raw?.data || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadListings();
  }, []);

  const visibleListings = useMemo(() => {
    const q = query.trim().toLowerCase();
    let list = listings.filter((item) => {
      const matchesStatus =
        statusFilter === "all" ||
        (item.status || "pending").toLowerCase() === statusFilter;
      const matchesQuery =
        !q ||
        (item.title || "").toLowerCase().includes(q) ||
        (item.seller?.shopName || item.seller?.name || "")
          .toLowerCase()
          .includes(q);
      return matchesStatus && matchesQuery;
    });

    if (sortBy === "price_asc") {
      list = [...list].sort((a, b) => Number(a.price || 0) - Number(b.price || 0));
    } else if (sortBy === "price_desc") {
      list = [...list].sort((a, b) => Number(b.price || 0) - Number(a.price || 0));
    }
    return list;
  }, [listings, query, statusFilter, sortBy]);

  async function handleModerate(id, payload, msg) {
    setBusyId(id);
    setNotice("");
    try {
      await apiRequest(`/admin/listings/${id}`, {
        method: "PATCH",
        body: payload,
      });
      setNotice(msg);
      await loadListings();
    } catch (err) {
      setNotice(err?.message || "Could not update listing.");
    } finally {
      setBusyId("");
    }
  }

  async function handleRemove(id) {
    setBusyId(id);
    setNotice("");
    try {
      await apiRequest(`/listings/${id}`, { method: "DELETE" });
      setNotice("Listing removed/archived.");
      await loadListings();
    } catch (err) {
      setNotice(err?.message || "Could not remove listing.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Listings"
      subtitle="Search, filter, approve, feature, or remove marketplace listings."
      role="admin"
      userProfile={profile}
      navItems={ADMIN_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Listings ({visibleListings.length})</h2>
          <div className="flex flex-wrap items-center gap-2">
            <label className="relative flex items-center">
              <Search className="pointer-events-none absolute left-3 h-4 w-4 text-[#13221c]/45" />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search title or shop..."
                className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 py-1.5 pl-9 pr-3 text-xs"
              />
            </label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-3.5 py-1.5 text-xs font-bold"
            >
              <option value="all">All</option>
              <option value="pending">Pending</option>
              <option value="approved">Approved</option>
              <option value="active">Active</option>
              <option value="rejected">Rejected</option>
              <option value="archived">Archived</option>
            </select>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-3.5 py-1.5 text-xs font-bold"
            >
              <option value="newest">Newest</option>
              <option value="price_asc">Price: Low to High</option>
              <option value="price_desc">Price: High to Low</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : visibleListings.length ? (
          <div className="mt-4 space-y-2.5">
            {visibleListings.map((item) => {
              const id = item._id || item.id;
              const thumb = getListingThumbnail(item);
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3.5 text-xs"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <ListingThumb src={thumb} alt={item.title} />
                    <div className="min-w-0">
                      <p className="text-sm font-black">
                        {item.title}{" "}
                        <span className="ml-2 rounded-full bg-[#f6f2ea] px-2.5 py-0.5 text-[11px] uppercase">
                          {item.status || "pending"}
                        </span>
                        {item.isFeatured ? (
                          <span className="ml-1.5 rounded-full bg-amber-100 px-2 py-0.5 text-[11px] font-bold text-amber-800">
                            FEATURED
                          </span>
                        ) : null}
                      </p>
                      <p className="text-[#13221c]/65">
                        ৳{Number(item.price || 0).toLocaleString()} · Seller:{" "}
                        {item.seller?.shopName || item.seller?.name || "N/A"}
                        {item.condition ? ` · ${item.condition}` : ""}
                        {typeof item.stock === "number" ? ` · Stock: ${item.stock}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() =>
                        handleModerate(id, { status: "approved" }, "Listing approved.")
                      }
                      className="inline-flex items-center gap-1 rounded-full bg-[#13221c] px-3 py-1.5 font-bold text-[#fffdf9] hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() =>
                        handleModerate(id, { status: "rejected" }, "Listing rejected.")
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-red-300 hover:text-red-700 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() =>
                        handleModerate(
                          id,
                          { isFeatured: !item.isFeatured },
                          !item.isFeatured ? "Listing featured." : "Listing unfeatured."
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#d49b27] disabled:opacity-50"
                    >
                      <Sparkles className="h-3.5 w-3.5 text-[#d49b27]" />
                      {item.isFeatured ? "Unfeature" : "Feature"}
                    </button>
                    <button
                      type="button"
                      disabled={busyId === id}
                      onClick={() => handleRemove(id)}
                      className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Remove
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No listings match.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminListingsPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminListingsContent />
    </AuthGuard>
  );
}