"use client";

import { useEffect, useState } from "react";
import { Star } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function extractId(val) {
  if (!val) return "";
  if (typeof val === "string") return val;
  return String(val._id || val.id || "");
}

function BuyerReviewsContent() {
  const [profile, setProfile] = useState(null);
  const [reviews, setReviews] = useState([]);
  const [eligibleOrders, setEligibleOrders] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadData() {
    setLoading(true);
    try {
      const [meRes, revRes, ordRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/reviews/my"),
        apiRequest("/orders/my"),
      ]);

      let myReviews = [];
      let orders = [];

      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }

      if (revRes.status === "fulfilled") {
        const raw = revRes.value;
        myReviews = Array.isArray(raw)
          ? raw
          : raw?.reviews || raw?.items || raw?.data || [];
        setReviews(myReviews);
      } else {
        setReviews([]);
        setNotice(
          revRes.reason?.message || "Could not load your submitted reviews."
        );
      }

      if (ordRes.status === "fulfilled") {
        const rawOrd = ordRes.value;
        orders = Array.isArray(rawOrd)
          ? rawOrd
          : rawOrd?.orders || rawOrd?.items || rawOrd?.data || [];
      }

      const reviewedOrderIds = new Set(
        myReviews.map((r) => extractId(r?.order)).filter(Boolean)
      );
      const reviewedListingIds = new Set(
        myReviews.map((r) => extractId(r?.listing)).filter(Boolean)
      );

      const eligible = orders.filter((o) => {
        const id = extractId(o);
        const listingId = extractId(o.listing);
        const currentStatus = o.orderStatus || o.status;
        return (
          currentStatus === "delivered" &&
          !o.hasReview &&
          !reviewedOrderIds.has(id) &&
          (!listingId || !reviewedListingIds.has(listingId))
        );
      });

      setEligibleOrders(eligible);
      if (eligible.length) {
        setSelectedOrderId((prev) => {
          const exists = eligible.some((o) => extractId(o) === String(prev));
          return exists ? prev : extractId(eligible[0]);
        });
      } else {
        setSelectedOrderId("");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!selectedOrderId) return;

    const orderDoc = eligibleOrders.find(
      (o) => extractId(o) === String(selectedOrderId)
    );
    if (!orderDoc) {
      setNotice(
        "Only delivered orders without an existing review can be reviewed."
      );
      return;
    }

    setSubmitting(true);
    setNotice("");
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: {
          orderId: extractId(orderDoc),
          listingId: extractId(orderDoc.listing),
          rating: Number(rating),
          comment: comment.trim(),
        },
      });
      setNotice("Review submitted.");
      setComment("");
      setRating(5);
      await loadData();
    } catch (err) {
      setNotice(err?.message || "Could not submit review.");
      await loadData();
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashShell
      title="My Reviews"
      subtitle="Leave reviews only for delivered orders; duplicate reviews are blocked."
      role="buyer"
      userProfile={profile}
      navItems={BUYER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Write a Review</h2>
        {eligibleOrders.length ? (
          <form onSubmit={handleSubmit} className="mt-4 space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <select
                value={selectedOrderId}
                onChange={(e) => setSelectedOrderId(e.target.value)}
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              >
                {eligibleOrders.map((o) => {
                  const id = extractId(o);
                  return (
                    <option key={id} value={id}>
                      {o.listing?.title || "Delivered Order"} (#{id.slice(-6)})
                    </option>
                  );
                })}
              </select>

              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Poor</option>
                <option value={1}>1 - Bad</option>
              </select>
            </div>

            <textarea
              rows={3}
              required
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Write your review..."
              className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={submitting}
              className="rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
            >
              {submitting ? "Submitting..." : "Submit Review"}
            </button>
          </form>
        ) : (
          <p className="mt-2 text-xs text-[#13221c]/65">
            No unreviewed delivered orders available right now.
          </p>
        )}
      </div>

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">
          Submitted Reviews ({reviews.length})
        </h2>
        {loading ? (
          <div className="mt-4 h-28 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : reviews.length ? (
          <div className="mt-4 space-y-2.5">
            {reviews.map((rev) => (
              <div
                key={extractId(rev)}
                className="rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm font-black">
                    {rev.listing?.title || "Marketplace Item"}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold">
                    <Star className="h-3.5 w-3.5 text-[#d49b27]" />
                    {rev.rating}/5
                  </span>
                </div>
                <p className="mt-1 text-[#13221c]/75">{rev.comment}</p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No reviews yet.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function BuyerReviewsPage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <BuyerReviewsContent />
    </AuthGuard>
  );
}