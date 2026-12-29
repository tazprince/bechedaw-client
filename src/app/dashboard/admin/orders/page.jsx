"use client";

import { useEffect, useMemo, useState } from "react";
import { RotateCcw, Search, X } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminOrdersContent() {
  const { notify } = useToast();
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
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
    const q = searchQuery.trim().toLowerCase();
    const fromTime = dateFrom ? new Date(`${dateFrom}T00:00:00`).getTime() : null;
    const toTime = dateTo ? new Date(`${dateTo}T23:59:59.999`).getTime() : null;

    return orders.filter((order) => {
      const id = String(order._id || order.id || "").toLowerCase();
      const orderState = String(
        order.orderStatus || order.status || "pending"
      ).toLowerCase();
      const paymentState = String(order.paymentStatus || "pending").toLowerCase();

      if (statusFilter !== "all" && orderState !== statusFilter) {
        return false;
      }

      if (paymentFilter !== "all" && paymentState !== paymentFilter) {
        return false;
      }

      if (fromTime || toTime) {
        const created = order.createdAt ? new Date(order.createdAt).getTime() : NaN;
        if (Number.isNaN(created)) return false;
        if (fromTime && created < fromTime) return false;
        if (toTime && created > toTime) return false;
      }

      if (q) {
        const buyerName = String(order.buyer?.name || "").toLowerCase();
        const buyerEmail = String(order.buyer?.email || "").toLowerCase();
        const sellerName = String(
          order.seller?.shopName || order.seller?.name || ""
        ).toLowerCase();
        const listingTitle = String(order.listing?.title || "").toLowerCase();

        const matched =
          id.includes(q) ||
          buyerName.includes(q) ||
          buyerEmail.includes(q) ||
          sellerName.includes(q) ||
          listingTitle.includes(q);

        if (!matched) return false;
      }

      return true;
    });
  }, [orders, searchQuery, statusFilter, paymentFilter, dateFrom, dateTo]);

  function clearFilters() {
    setSearchQuery("");
    setStatusFilter("all");
    setPaymentFilter("all");
    setDateFrom("");
    setDateTo("");
  }

  async function handleRefund(orderId) {
    setBusyId(orderId);
    setNotice("");
    try {
      try {
        await apiRequest(`/admin/orders/${orderId}/refund`, { method: "PATCH" });
      } catch {
        await apiRequest(`/orders/${orderId}/refund`, { method: "POST" });
      }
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

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== "all" ||
    paymentFilter !== "all" ||
    Boolean(dateFrom) ||
    Boolean(dateTo);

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

      <div className="overflow-hidden rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Orders ({filteredOrders.length})</h2>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={clearFilters}
              className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 text-xs font-bold hover:border-[#13221c]"
            >
              <X className="h-3.5 w-3.5" />
              Clear Filters
            </button>
          ) : null}
        </div>

        <div className="mt-4 space-y-3">
          <div className="grid gap-3 md:grid-cols-2">
            <div className="relative">
              <Search className="absolute left-3.5 top-2.5 h-4 w-4 text-[#13221c]/45" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search order ID, buyer email/name, item..."
                className="w-full rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 py-2 pl-9 pr-4 text-xs font-medium outline-none focus:border-[#13221c]"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="w-full rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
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

              <select
                value={paymentFilter}
                onChange={(e) => setPaymentFilter(e.target.value)}
                className="w-full rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
              >
                <option value="all">All Payments</option>
                <option value="pending">Pending</option>
                <option value="paid">Paid</option>
                <option value="failed">Failed</option>
                <option value="refunded">Refunded</option>
              </select>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="flex items-center gap-2 rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-1.5 text-xs font-bold text-[#13221c]/75">
              <span className="shrink-0">From</span>
              <input
                type="date"
                value={dateFrom}
                onChange={(e) => setDateFrom(e.target.value)}
                aria-label="From date"
                className="w-full min-w-0 bg-transparent text-xs font-medium text-[#13221c] outline-none"
              />
            </label>
            <label className="flex items-center gap-2 rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-1.5 text-xs font-bold text-[#13221c]/75">
              <span className="shrink-0">To</span>
              <input
                type="date"
                value={dateTo}
                onChange={(e) => setDateTo(e.target.value)}
                aria-label="To date"
                className="w-full min-w-0 bg-transparent text-xs font-medium text-[#13221c] outline-none"
              />
            </label>
          </div>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : filteredOrders.length ? (
          <div className="mt-4 space-y-2.5">
            {filteredOrders.map((order) => {
              const id = order._id || order.id;
              const amount = Number(order.amount || order.totalAmount || 0);
              const orderState = order.orderStatus || order.status || "pending";
              const buyerLabel =
                order.buyer?.name || order.buyer?.email || "N/A";
              const createdLabel = order.createdAt
                ? new Date(order.createdAt).toLocaleDateString()
                : "";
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
                      Buyer: <span className="font-semibold">{buyerLabel}</span> ·
                      ৳{amount.toLocaleString()} · Payment:{" "}
                      <span className="uppercase">{order.paymentStatus || "pending"}</span> ·
                      Status: <span className="uppercase">{orderState}</span>
                      {createdLabel ? ` · ${createdLabel}` : ""}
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
          <div className="mt-3 grid gap-2 rounded-2xl border border-[#e3dacb] bg-[#fffdf9] p-4 sm:grid-cols-2">
            <p>
              <span className="font-bold">Order ID:</span>{" "}
              <span className="font-mono">
                {selectedOrder._id || selectedOrder.id}
              </span>
            </p>
            <p>
              <span className="font-bold">Buyer:</span>{" "}
              {selectedOrder.buyer?.name || "N/A"} (
              {selectedOrder.buyer?.email || "N/A"})
            </p>
            <p>
              <span className="font-bold">Seller:</span>{" "}
              {selectedOrder.seller?.shopName ||
                selectedOrder.seller?.name ||
                "N/A"}
            </p>
            <p>
              <span className="font-bold">Total:</span>{" "}
              {selectedOrder.currency || "BDT"}{" "}
              {Number(
                selectedOrder.totalAmount ?? selectedOrder.amount ?? 0
              ).toLocaleString()}
            </p>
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