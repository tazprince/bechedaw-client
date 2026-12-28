"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { SELLER_NAV } from "@/lib/dashboardNav";

function SellerSalesContent() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function loadSales() {
    setLoading(true);
    try {
      const [meRes, salesRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/orders/sales"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (salesRes.status === "fulfilled") {
        const raw = salesRes.value;
        setOrders(
          Array.isArray(raw)
            ? raw
            : raw?.orders || raw?.sales || raw?.data || []
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSales();
  }, []);

  async function updateOrderStatus(orderId, status) {
    setBusyId(orderId);
    setNotice("");
    try {
      await apiRequest(`/orders/${orderId}/status`, {
        method: "PATCH",
        body: { status, orderStatus: status },
      });
      setNotice(`Order marked as ${status}.`);
      await loadSales();
    } catch (err) {
      setNotice(err?.message || "Failed to update order status.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="My Sales"
      subtitle="Orders received for your listings. Mark shipments as shipped or delivered."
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
        <h2 className="text-lg font-black">Received Orders ({orders.length})</h2>
        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : orders.length ? (
          <div className="mt-4 space-y-2.5">
            {orders.map((order) => {
              const id = order._id || order.id;
              const currentStatus =
                order.orderStatus || order.status || "pending";
              const isBusy = busyId === id;

              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">
                      {order.listing?.title ||
                        `Order #${String(id).slice(-6)}`}
                    </p>
                    <p className="text-[#13221c]/65">
                      Buyer:{" "}
                      {order.buyer?.name || order.buyer?.email || "Buyer"} · ৳
                      {Number(
                        order.totalAmount || order.amount || 0
                      ).toLocaleString()}{" "}
                      · Payment: {order.paymentStatus || "pending"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-full bg-[#f6f2ea] px-2.5 py-1 font-bold uppercase">
                      {currentStatus}
                    </span>
                    <button
                      type="button"
                      disabled={isBusy || currentStatus === "shipped"}
                      onClick={() => updateOrderStatus(id, "shipped")}
                      className="rounded-full bg-[#13221c] px-3 py-1.5 font-bold text-[#fffdf9] disabled:opacity-50"
                    >
                      Mark Shipped
                    </button>
                    <button
                      type="button"
                      disabled={isBusy || currentStatus === "delivered"}
                      onClick={() => updateOrderStatus(id, "delivered")}
                      className="rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c] disabled:opacity-50"
                    >
                      Mark Delivered
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No sales yet.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function SellerSalesPage() {
  return (
    <AuthGuard allowedRoles={["seller"]}>
      <SellerSalesContent />
    </AuthGuard>
  );
}