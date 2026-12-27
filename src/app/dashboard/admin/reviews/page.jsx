"use client";

import { useEffect, useMemo, useState } from "react";
import { Star, Trash2 } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminReviewsContent() {
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [ratingFilter, setRatingFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadReviews() {
    setLoading(true);
    try {
      const [meRes, revRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/admin/reviews"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (revRes.status === "fulfilled") {
        const raw = revRes.value;
        const list = Array.isArray(raw) ? raw : raw?.reviews || raw?.data || [];
        setReviews(list);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadReviews();
  }, []);

  const filtered = useMemo(() => {
    if (ratingFilter === "all") return reviews;
    return reviews.filter((r) => String(r.rating) === String(ratingFilter));
  }, [reviews, ratingFilter]);

  async function handleDelete(reviewId) {
    setBusyId(reviewId);
    setNotice("");
    try {
      await apiRequest(`/admin/reviews/${reviewId}`, { method: "DELETE" });
      setNotice("Review deleted.");
      await loadReviews();
    } catch (err) {
      setNotice(err?.message || "Could not delete review.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Reviews"
      subtitle="Inspect buyer reviews and remove spam or abusive feedback."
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
          <h2 className="text-lg font-black">Reviews ({filtered.length})</h2>
          <select
            value={ratingFilter}
            onChange={(e) => setRatingFilter(e.target.value)}
            className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
          >
            <option value="all">All Ratings</option>
            <option value="5">5 Stars</option>
            <option value="4">4 Stars</option>
            <option value="3">3 Stars</option>
            <option value="2">2 Stars</option>
            <option value="1">1 Star</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : filtered.length ? (
          <div className="mt-4 space-y-2.5">
            {filtered.map((rev) => {
              const id = rev._id || rev.id;
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3.5 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-black">
                        {rev.listing?.title || "Marketplace Item"}
                      </p>
                      <span className="inline-flex items-center gap-1 rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold">
                        <Star className="h-3.5 w-3.5 text-[#d49b27]" />
                        {rev.rating}/5
                      </span>
                    </div>
                    <p className="text-[#13221c]/75">{rev.comment}</p>
                    <p className="text-[#13221c]/55">
                      By: {rev.user?.name || rev.buyer?.name || "Buyer"}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={busyId === id}
                    onClick={() => handleDelete(id)}
                    className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No reviews match.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminReviewsPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminReviewsContent />
    </AuthGuard>
  );
}