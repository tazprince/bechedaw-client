"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, XCircle, Ban } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminSellersContent() {
  const [profile, setProfile] = useState(null);
  const [apps, setApps] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadSellers() {
    setLoading(true);
    try {
      const query =
        statusFilter === "all" ? "" : `?status=${encodeURIComponent(statusFilter)}`;
      const [meRes, appsRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest(`/admin/seller-applications${query}`),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (appsRes.status === "fulfilled") {
        const raw = appsRes.value;
        setApps(Array.isArray(raw) ? raw : raw?.applications || raw?.data || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSellers();
  }, [statusFilter]);

  async function handleReview(appId, status) {
    setBusyId(appId);
    setNotice("");
    try {
      await apiRequest(`/admin/seller-applications/${appId}`, {
        method: "PATCH",
        body: { status },
      });
      setNotice(`Seller application ${status}.`);
      await loadSellers();
    } catch (err) {
      setNotice(err?.message || "Could not review application.");
    } finally {
      setBusyId("");
    }
  }

  async function handleBanSeller(userId, currentlyBanned) {
    if (!userId) return;
    setBusyId(userId);
    setNotice("");
    try {
      await apiRequest(`/admin/users/${userId}/ban`, {
        method: "PATCH",
        body: {
          isBanned: !currentlyBanned,
          reason: !currentlyBanned ? "Seller suspended by admin" : "",
        },
      });
      setNotice(!currentlyBanned ? "Seller suspended." : "Seller unsuspended.");
      await loadSellers();
    } catch (err) {
      setNotice(err?.message || "Could not update ban status.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Sellers"
      subtitle="Filter seller applications, approve or reject shops, and suspend sellers."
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
          <h2 className="text-lg font-black">Seller Applications ({apps.length})</h2>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2 text-xs font-bold"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : apps.length ? (
          <div className="mt-4 space-y-2.5">
            {apps.map((app) => {
              const id = app._id || app.id;
              const userDoc = app.user && typeof app.user === "object" ? app.user : null;
              const userId = userDoc?._id || userDoc?.id || app.user;
              const isApproved = app.status === "approved";
              const isRejected = app.status === "rejected";
              const isBanned = Boolean(userDoc?.isBanned);

              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3.5 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">
                      {app.shopName || "Unnamed Shop"}{" "}
                      <span className="ml-2 rounded-full bg-[#f6f2ea] px-2.5 py-0.5 text-[11px] uppercase">
                        {app.status || "pending"}
                      </span>
                    </p>
                    <p className="text-[#13221c]/65">
                      {userDoc?.name || "User"} · {userDoc?.email || ""} · Phone:{" "}
                      {app.phone || "N/A"}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={busyId === id || isApproved}
                      onClick={() => handleReview(id, "approved")}
                      className="inline-flex items-center gap-1 rounded-full bg-[#13221c] px-3.5 py-1.5 font-bold text-[#fffdf9] hover:bg-emerald-700 disabled:opacity-50"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Approve
                    </button>
                    <button
                      type="button"
                      disabled={busyId === id || isRejected}
                      onClick={() => handleReview(id, "rejected")}
                      className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3.5 py-1.5 font-bold hover:border-red-300 hover:text-red-700 disabled:opacity-50"
                    >
                      <XCircle className="h-3.5 w-3.5" />
                      Reject
                    </button>
                    {userId ? (
                      <button
                        type="button"
                        disabled={busyId === userId}
                        onClick={() => handleBanSeller(userId, isBanned)}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3.5 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        {isBanned ? "Unsuspend" : "Suspend"}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">
            No seller applications for this filter.
          </p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminSellersPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminSellersContent />
    </AuthGuard>
  );
}