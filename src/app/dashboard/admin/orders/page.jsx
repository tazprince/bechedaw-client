"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminOrdersContent() {
  const { notify } = useToast();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const [meRes, ordRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/admin/orders"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (ordRes.status === "fulfilled") {
        const raw = ordRes.value;
        const list = Array.isArray(raw) ? raw : raw?.orders || raw?.data || [];
        setOrders(list);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  const filteredOrders = useMemo(() => {
    if (statusFilter === "all") return orders;
    return orders.filter(
      (o) =>
        (o.orderStatus || o.status || "pending").toLowerCase() === statusFilter
    );
  }, [orders, statusFilter]);

  async function handleRefund(orderId) {
    setBusyId(orderId);
    setNotice("");
    try {
      await apiRequest(`/admin/orders/${orderId}/refund`, { method: "PATCH" });
      setNotice("Order marked as refunded.");
      notify("Order refunded.", "success");
      await loadOrders();
    } catch (err) {
      const msg = err?.message || "Could not process refund status.";
      setNotice(msg);
      notify(msg, "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Orders"
      subtitle="Filter platform orders, inspect details, and mark refunds."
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
          <h2 className="text-lg font-black">Orders ({filteredOrders.length})</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="placed">Placed</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="refunded">Refunded</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : filteredOrders.length ? (
          <div className="mt-4 space-y-2.5">
            {filteredOrders.map((order) => {
              const id = order._id || order.id;
              const amount = Number(order.amount || order.totalAmount || 0);
              const orderState = order.orderStatus || order.status || "pending";
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3.5 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">
                      {order.listing?.title || `Order #${String(id).slice(-6)}`}
                    </p>
                    <p className="text-[#13221c]/65">
                      ID: <span className="font-mono">{String(id).slice(-8)}</span> ·
                      ৳{amount.toLocaleString()} · Payment:{" "}
                      <span className="uppercase">{order.paymentStatus || "pending"}</span> ·
                      Status: <span className="uppercase">{orderState}</span>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setSelectedOrder(order)}
                      className="rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                    >
                      Inspect
                    </button>
                    {order.paymentStatus === "paid" && orderState !== "refunded" ? (
                      <button
                        type="button"
                        disabled={busyId === id}
                        onClick={() => handleRefund(id)}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        Refund
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No orders match.</p>
        )}
      </div>

      {selectedOrder ? (
        <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 text-xs">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-black">Order Inspector</h3>
            <button
              type="button"
              onClick={() => setSelectedOrder(null)}
              className="rounded-full border border-[#e3dacb] px-3 py-1 font-bold"
            >
              Close
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-2xl bg-[#f6f2ea] p-4 font-mono text-[11px]">
            {JSON.stringify(selectedOrder, null, 2)}
          </pre>
        </div>
      ) : null}
    </DashShell>
  );
}

export default function AdminOrdersPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminOrdersContent />
    </AuthGuard>
  );
}