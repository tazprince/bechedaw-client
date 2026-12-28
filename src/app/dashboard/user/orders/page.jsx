"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Download, Eye, CheckCircle2 } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function downloadReceipt(order) {
  const id = order._id || order.id || "order";
  const status = order.orderStatus || order.status || "pending";
  const content = [
    "BECHEDAW.COM - PAYMENT RECEIPT",
    "--------------------------------",
    `Order ID: ${id}`,
    `Transaction ID: ${order.transactionId || "N/A"}`,
    `Item: ${order.listing?.title || "Marketplace Item"}`,
    `Amount: BDT ${Number(order.totalAmount ?? order.amount ?? 0).toLocaleString()}`,
    `Payment Status: ${order.paymentStatus || "pending"}`,
    `Order Status: ${status}`,
    `Date: ${order.createdAt ? new Date(order.createdAt).toLocaleString() : new Date().toLocaleString()}`,
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `receipt-${String(id).slice(-6)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function BuyerOrdersContent() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [busyId, setBusyId] = useState("");

  async function loadOrders() {
    setLoading(true);
    try {
      const [meRes, ordersRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/orders/my"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (ordersRes.status === "fulfilled") {
        const raw = ordersRes.value;
        setOrders(Array.isArray(raw) ? raw : raw?.orders || raw?.data || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOrders();
  }, []);

  async function handleDeliver(orderId) {
    setBusyId(orderId);
    setNotice("");
    try {
      await apiRequest(`/orders/${orderId}/deliver`, { method: "PATCH" });
      setNotice("Order marked as delivered. You can now leave a review.");
      await loadOrders();
    } catch (err) {
      setNotice(err?.message || "Could not mark order as delivered.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="My Orders"
      subtitle="View order history, download receipts, confirm delivery, and leave reviews."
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
        <h2 className="text-lg font-black">Orders ({orders.length})</h2>
        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : orders.length ? (
          <div className="mt-4 space-y-2.5">
            {orders.map((order) => {
              const id = order._id || order.id;
              const status = order.orderStatus || order.status || "pending";
              const amount = Number(order.totalAmount ?? order.amount ?? 0);
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">
                      {order.listing?.title || `Order #${String(id).slice(-6)}`}
                    </p>
                    <p className="text-[#13221c]/65">
                      ID: <span className="font-mono">{String(id).slice(-8)}</span> ·
                      ৳{amount.toLocaleString()} · Payment:{" "}
                      <span className="uppercase">{order.paymentStatus || "pending"}</span> ·
                      Status: <span className="uppercase">{status}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link
                      href={`/dashboard/user/orders/${id}`}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                    >
                      <Eye className="h-3.5 w-3.5" />
                      Details
                    </Link>

                    {order.paymentStatus === "paid" ? (
                      <button
                        type="button"
                        onClick={() => downloadReceipt(order)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                      >
                        <Download className="h-3.5 w-3.5" />
                        Receipt
                      </button>
                    ) : null}

                    {status === "shipped" ? (
                      <button
                        type="button"
                        disabled={busyId === id}
                        onClick={() => handleDeliver(id)}
                        className="inline-flex items-center gap-1 rounded-full bg-[#13221c] px-3 py-1.5 font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Mark Delivered
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No orders placed yet.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function BuyerOrdersPage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <BuyerOrdersContent />
    </AuthGuard>
  );
}