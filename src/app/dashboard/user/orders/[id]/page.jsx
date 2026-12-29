"use client";

import { useEffect, useState } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import { Download, CheckCircle2, Star } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function OrderDetailsContent() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const id = params?.id;

  const paymentFlag = searchParams.get("payment");
  const sessionId = searchParams.get("session_id");

  const [profile, setProfile] = useState(null);
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function loadOrder() {
    if (!id) return;
    setLoading(true);
    try {
      const [meRes, orderRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest(`/orders/${id}`),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (orderRes.status === "fulfilled") {
        setOrder(orderRes.value?.order || orderRes.value || null);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let active = true;
    (async () => {
      if (!id) return;
      if (paymentFlag === "success" && sessionId) {
        try {
          const verifyRes = await apiRequest("/orders/verify-payment", {
            method: "POST",
            body: { sessionId, orderId: id },
          });
          if (active) {
            setNotice(
              verifyRes?.alreadyVerified
                ? "Payment already verified."
                : "Payment verified and order confirmed."
            );
            router.replace(`/dashboard/user/orders/${id}`);
          }
        } catch (err) {
          if (active) {
            setNotice(err?.message || "Could not verify payment.");
          }
        }
      }
      if (active) await loadOrder();
    })();
    return () => {
      active = false;
    };
  }, [id, paymentFlag, sessionId, router]);

  async function handleDeliver() {
    setSubmitting(true);
    setNotice("");
    try {
      await apiRequest(`/orders/${id}/deliver`, { method: "PATCH" });
      setNotice("Marked as delivered.");
      await loadOrder();
    } catch (err) {
      setNotice(err?.message || "Could not update order.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleReview(e) {
    e.preventDefault();
    const listingId = order?.listing?._id || order?.listing;
    if (!listingId) return;
    setSubmitting(true);
    setNotice("");
    try {
      await apiRequest("/reviews", {
        method: "POST",
        body: {
          orderId: order._id || order.id,
          listingId,
          rating: Number(rating),
          comment: comment.trim(),
        },
      });
      setNotice("Review submitted.");
      setComment("");
      await loadOrder();
    } catch (err) {
      setNotice(err?.message || "Could not submit review.");
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDownloadReceipt() {
    if (!order) return;
    const orderId = order._id || order.id;

    const myId = String(profile?._id || profile?.id || "");
    const buyerId = String(order?.buyer?._id || order?.buyer || "");
    const sellerId = String(order?.seller?._id || order?.seller || "");
    const isAdmin = profile?.role === "admin";
    const isParticipant =
      (myId && (myId === buyerId || myId === sellerId)) || isAdmin;

    if (!isParticipant) {
      setNotice("You can only download receipts for your own orders.");
      return;
    }

    try {
      const apiBase = (
        process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api"
      ).replace(/\/+$/, "");
      const token =
        typeof window !== "undefined"
          ? localStorage.getItem("bechedaw_token") ||
            localStorage.getItem("token") ||
            ""
          : "";

      const res = await fetch(`${apiBase}/orders/${orderId}/receipt`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        setNotice(errData?.message || "Could not download receipt.");
        return;
      }

      const text = await res.text();
      const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `receipt-${String(orderId).slice(-6)}.txt`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (err) {
      setNotice(err?.message || "Could not download receipt.");
    }
  }

  const currentStatus = order?.orderStatus || order?.status || "pending";
  const amount = Number(order?.totalAmount ?? order?.amount ?? 0);

  const myId = String(profile?._id || profile?.id || "");
  const buyerId = String(order?.buyer?._id || order?.buyer || "");
  const sellerId = String(order?.seller?._id || order?.seller || "");
  const canDownloadReceipt =
    order?.paymentStatus === "paid" &&
    ((myId && (myId === buyerId || myId === sellerId)) ||
      profile?.role === "admin");

  return (
    <DashShell
      title="Order Details"
      subtitle="Track timeline, confirm delivery, download receipt, and review."
      role="buyer"
      userProfile={profile}
      navItems={BUYER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <div className="h-48 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
      ) : !order ? (
        <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 text-xs">
          Order not found.
        </div>
      ) : (
        <>
          <div className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-xs text-[#13221c]/60">
                  Order #{String(order._id || order.id).slice(-8)}
                  {order.transactionId ? ` · Txn: ${order.transactionId}` : ""}
                </p>
                <h2 className="mt-1 text-xl font-black">
                  {order.listing?.title || "Marketplace Item"}
                </h2>
                <p className="mt-1 text-xs text-[#13221c]/70">
                  Seller:{" "}
                  {order.seller?.shopName ||
                    order.seller?.name ||
                    "Verified Seller"}{" "}
                  · Amount: ৳{amount.toLocaleString()}
                </p>
              </div>
              <div className="flex gap-2">
                <span className="rounded-full bg-[#f6f2ea] px-3 py-1 text-xs font-bold uppercase">
                  Payment: {order.paymentStatus || "pending"}
                </span>
                <span className="rounded-full bg-[#13221c] px-3 py-1 text-xs font-bold uppercase text-[#fffdf9]">
                  {currentStatus}
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {canDownloadReceipt ? (
                <button
                  type="button"
                  onClick={handleDownloadReceipt}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e3dacb] px-4 py-2 text-xs font-bold hover:border-[#13221c]"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Receipt
                </button>
              ) : null}

              {currentStatus === "shipped" ? (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={handleDeliver}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#13221c] px-4 py-2 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Mark as Delivered
                </button>
              ) : null}
            </div>
          </div>

          {currentStatus === "delivered" && !order.hasReview ? (
            <form
              onSubmit={handleReview}
              className="space-y-3 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
            >
              <h3 className="inline-center flex items-center gap-1.5 text-base font-black">
                <Star className="h-4 w-4 text-[#d49b27]" />
                Leave a Review
              </h3>
              <select
                value={rating}
                onChange={(e) => setRating(e.target.value)}
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-sm"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Good</option>
                <option value={3}>3 - Average</option>
                <option value={2}>2 - Poor</option>
                <option value={1}>1 - Bad</option>
              </select>
              <textarea
                rows={3}
                required
                value={comment}
                onChange={(e) => setComment(e.target.value)}
                placeholder="Share your experience with this order..."
                className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-[#b84a27] px-5 py-2 text-xs font-bold text-[#fffdf9] hover:bg-[#9c3c1e] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Review"}
              </button>
            </form>
          ) : null}
        </>
      )}
    </DashShell>
  );
}

export default function OrderDetailsPage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <OrderDetailsContent />
    </AuthGuard>
  );
}