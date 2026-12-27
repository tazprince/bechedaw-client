"use client";

import { useEffect, useMemo, useState } from "react";
import { Download } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function downloadTxLog(tx) {
  const id = tx._id || tx.id || "tx";
  const content = [
    "BECHEDAW.COM - TRANSACTION RECORD",
    "----------------------------------",
    `Transaction ID: ${id}`,
    `Order ID: ${tx.order?._id || tx.order || "N/A"}`,
    `Amount: BDT ${Number(tx.amount || 0).toLocaleString()}`,
    `Status: ${tx.status || "pending"}`,
    `Provider: ${tx.provider || tx.method || "stripe"}`,
    `Date: ${tx.createdAt ? new Date(tx.createdAt).toLocaleString() : new Date().toLocaleString()}`,
  ].join("\n");

  const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `tx-${String(id).slice(-6)}.txt`;
  a.click();
  URL.revokeObjectURL(url);
}

function AdminTransactionsContent() {
  const [profile, setProfile] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);

  async function loadTransactions() {
    setLoading(true);
    try {
      const [meRes, txRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/admin/transactions"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (txRes.status === "fulfilled") {
        const raw = txRes.value;
        const list = Array.isArray(raw)
          ? raw
          : raw?.transactions || raw?.payments || raw?.data || [];
        setTransactions(list);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTransactions();
  }, []);

  const filtered = useMemo(() => {
    if (statusFilter === "all") return transactions;
    return transactions.filter(
      (t) => (t.status || "pending").toLowerCase() === statusFilter
    );
  }, [transactions, statusFilter]);

  const totalVolume = useMemo(
    () =>
      filtered
        .filter((t) => ["paid", "succeeded", "completed"].includes((t.status || "").toLowerCase()))
        .reduce((sum, t) => sum + Number(t.amount || 0), 0),
    [filtered]
  );

  return (
    <DashShell
      title="Transactions"
      subtitle="Payment logs, settlement statuses, and revenue totals."
      role="admin"
      userProfile={profile}
      navItems={ADMIN_NAV}
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Filtered Records
          </p>
          <p className="mt-2 font-mono text-2xl font-black">{filtered.length}</p>
        </div>
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Settled Volume
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#b84a27]">
            ৳{totalVolume.toLocaleString()}
          </p>
        </div>
      </div>

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Payment Logs</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
          >
            <option value="all">All Status</option>
            <option value="paid">Paid</option>
            <option value="succeeded">Succeeded</option>
            <option value="pending">Pending</option>
            <option value="refunded">Refunded</option>
            <option value="failed">Failed</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : filtered.length ? (
          <div className="mt-4 space-y-2.5">
            {filtered.map((tx) => {
              const id = tx._id || tx.id;
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3.5 text-xs"
                >
                  <div>
                    <p className="text-sm font-black font-mono">
                      TX #{String(id).slice(-8)} · ৳{Number(tx.amount || 0).toLocaleString()}
                    </p>
                    <p className="text-[#13221c]/65">
                      Status: <span className="uppercase font-bold">{tx.status || "pending"}</span> ·
                      Provider: {tx.provider || tx.method || "stripe"} ·
                      Order: {String(tx.order?._id || tx.order || "—").slice(-6)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadTxLog(tx)}
                    className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Export
                  </button>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No transactions found.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminTransactionsPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminTransactionsContent />
    </AuthGuard>
  );
}