"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Star } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function extractReviews(raw) {
  if (!raw) return [];
  if (Array.isArray(raw)) return raw;
  return raw?.reviews || raw?.items || raw?.data || [];
}

function UserDashboardContent() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [submittingSeller, setSubmittingSeller] = useState(false);

  async function loadData() {
    setLoading(true);
    try {
      const [meRes, ordersRes, reviewsRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/orders/my"),
        apiRequest("/reviews/my"),
      ]);

      if (meRes.status === "fulfilled") {
        const doc = meRes.value?.user || meRes.value || null;
        setProfile(doc);
        if (doc?.role === "seller") {
          router.replace("/dashboard/seller");
          return;
        }
        if (doc?.role === "admin") {
          router.replace("/dashboard/admin");
          return;
        }
      }

      if (ordersRes.status === "fulfilled") {
        const raw = ordersRes.value;
        setOrders(Array.isArray(raw) ? raw : raw?.orders || raw?.data || []);
      } else {
        setOrders([]);
      }

      if (reviewsRes.status === "fulfilled") {
        const list = extractReviews(reviewsRes.value);
        if (list.length) {
          setReviews(list);
        } else {
          const fallback = await apiRequest("/reviews/mine").catch(() => null);
          setReviews(extractReviews(fallback));
        }
      } else {
        const fallback = await apiRequest("/reviews/mine").catch(() => null);
        setReviews(extractReviews(fallback));
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  async function handleMarkDelivered(orderId) {
    setNotice("");
    try {
      await apiRequest(`/orders/${orderId}/deliver`, { method: "PATCH" });
      setNotice("Order marked as delivered. You can now leave a review.");
      await loadData();
    } catch (err) {
      setNotice(err.message || "Could not update order.");
    }
  }

  async function handleBecomeSeller(e) {
    e.preventDefault();
    setNotice("");
    setSubmittingSeller(true);
    try {
      await apiRequest("/seller-application", {
        method: "POST",
        body: {
          shopName: businessName.trim(),
          businessDescription: businessDescription.trim(),
        },
      });
      setNotice("Seller application submitted for admin review.");
      setBusinessName("");
      setBusinessDescription("");
    } catch (err) {
      setNotice(err.message || "Application failed.");
    } finally {
      setSubmittingSeller(false);
    }
  }

  const paidOrders = orders.filter((o) => o.paymentStatus === "paid");
  const paidCount = paidOrders.length;
  const totalSpent = paidOrders.reduce(
    (sum, o) => sum + Number(o.totalAmount ?? o.amount ?? 0),
    0
  );
  const recentOrders = orders.slice(0, 5);
  const recentReviews = reviews.slice(0, 5);

  return (
    <DashShell
      title="Buyer Desk"
      subtitle="Track Stripe payments, confirm deliveries, and apply to sell."
      role="buyer"
      userProfile={profile}
      navItems={BUYER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-3xl border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-black">{orders.length}</p>
        </div>
        <div className="rounded-3xl border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Paid Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#b84a27]">
            {paidCount}
          </p>
        </div>
        <div className="rounded-3xl border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Spent
          </p>
          <p className="mt-2 font-mono text-2xl font-black">
            ৳{totalSpent.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black">Recent Orders</h2>
          <Link
            href="/dashboard/user/orders"
            className="text-xs font-bold text-[#b84a27] hover:underline"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : recentOrders.length ? (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[#e3dacb] text-[#13221c]/60">
                  <th className="py-2.5 pr-3">Order</th>
                  <th className="py-2.5 pr-3">Amount</th>
                  <th className="py-2.5 pr-3">Payment</th>
                  <th className="py-2.5 pr-3">Status</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => {
                  const orderId = order._id || order.id || "";
                  const status = order.orderStatus || order.status || "placed";
                  const amount = Number(order.totalAmount ?? order.amount ?? 0);

                  return (
                    <tr
                      key={orderId}
                      className="border-b border-dashed border-[#e3dacb]"
                    >
                      <td className="py-3 pr-3 font-mono font-bold">
                        <Link
                          href={`/dashboard/user/orders/${orderId}`}
                          className="hover:text-[#b84a27] hover:underline"
                        >
                          {String(orderId).slice(-6)}
                        </Link>
                      </td>
                      <td className="py-3 pr-3 font-mono">
                        ৳{amount.toLocaleString()}
                      </td>
                      <td className="py-3 pr-3 uppercase">
                        {order.paymentStatus || "pending"}
                      </td>
                      <td className="py-3 pr-3 uppercase">{status}</td>
                      <td className="py-3 text-right">
                        {status === "shipped" ? (
                          <button
                            type="button"
                            onClick={() => handleMarkDelivered(orderId)}
                            className="rounded-full bg-[#13221c] px-3 py-1 font-bold text-[#fffdf9] hover:bg-[#b84a27]"
                          >
                            Confirm Delivery
                          </button>
                        ) : (
                          <Link
                            href={`/dashboard/user/orders/${orderId}`}
                            className="rounded-full border border-[#e3dacb] px-3 py-1 font-bold hover:border-[#13221c]"
                          >
                            Details
                          </Link>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/60">No orders yet.</p>
        )}
      </div>

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-lg font-black">Recent Reviews</h2>
          <Link
            href="/dashboard/user/reviews"
            className="text-xs font-bold text-[#b84a27] hover:underline"
          >
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="mt-4 h-20 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : recentReviews.length ? (
          <div className="mt-4 space-y-2.5">
            {recentReviews.map((rev) => {
              const revId = rev._id || rev.id;
              return (
                <div
                  key={revId}
                  className="rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-black text-[#13221c]">
                      {rev.listing?.title || "Reviewed Listing"}
                    </p>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold">
                      <Star className="h-3.5 w-3.5 text-[#d49b27]" />
                      {rev.rating}/5
                    </span>
                  </div>
                  {rev.comment ? (
                    <p className="mt-1 text-[#13221c]/70">{rev.comment}</p>
                  ) : null}
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/60">No reviews yet.</p>
        )}
      </div>

      <form
        onSubmit={handleBecomeSeller}
        className="space-y-3 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
      >
        <h2 className="text-lg font-black">Become a Seller</h2>
        <p className="text-xs text-[#13221c]/65">
          Submit your shop details. Admin approval unlocks listing creation.
        </p>
        <input
          type="text"
          required
          value={businessName}
          onChange={(e) => setBusinessName(e.target.value)}
          placeholder="Shop / Business Name"
          className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />
        <textarea
          rows={2}
          required
          value={businessDescription}
          onChange={(e) => setBusinessDescription(e.target.value)}
          placeholder="What will you sell?"
          className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={submittingSeller}
          className="rounded-full bg-[#b84a27] px-5 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#9c3c1e] disabled:opacity-60"
        >
          {submittingSeller ? "Submitting..." : "Apply for Seller"}
        </button>
      </form>
    </DashShell>
  );
}

export default function UserDashboardPage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <UserDashboardContent />
    </AuthGuard>
  );
}