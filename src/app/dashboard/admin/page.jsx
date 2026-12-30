"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { CheckCircle2, XCircle, Clock, ArrowUpRight } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

const ADMIN_SECTIONS = [
  { href: "/dashboard/admin/users", label: "Manage Users", desc: "Search, ban/unban, promote sellers" },
  { href: "/dashboard/admin/sellers", label: "Manage Sellers", desc: "Approve or reject applications" },
  { href: "/dashboard/admin/listings", label: "Manage Listings", desc: "Moderate, feature, remove items" },
  { href: "/dashboard/admin/categories", label: "Manage Categories", desc: "CRUD & safe delete checks" },
  { href: "/dashboard/admin/orders", label: "Manage Orders", desc: "Filter, inspect, refunds" },
  { href: "/dashboard/admin/transactions", label: "Transactions", desc: "Payment logs & revenue" },
  { href: "/dashboard/admin/reviews", label: "Manage Reviews", desc: "Remove abusive reviews" },
];

function StatusBadge({ status }) {
  const s = (status || "pending").toLowerCase();

  if (s === "approved" || s === "active") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Approved
      </span>
    );
  }

  if (s === "rejected" || s === "archived") {
    return (
      <span className="inline-flex items-center gap-1 rounded-full border border-red-200 bg-red-50 px-2.5 py-0.5 text-[11px] font-bold text-red-700">
        <XCircle className="h-3.5 w-3.5" />
        {s === "archived" ? "Archived" : "Rejected"}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
      <Clock className="h-3.5 w-3.5" />
      Pending
    </span>
  );
}

function formatMonthLabel(year, month) {
  if (!year || !month) return "N/A";
  const d = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(d.getTime())) return `${month}/${year}`;
  return d.toLocaleString("en-US", { month: "short", year: "numeric" });
}

async function fetchAdminStats() {
  return apiRequest("/stats");
}

function AdminDashboardContent() {
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [sellerApps, setSellerApps] = useState([]);
  const [notice, setNotice] = useState("");
  const [listingsError, setListingsError] = useState("");
  const [appsError, setAppsError] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const didLoadRef = useRef(false);

  async function loadAdminData({ initial = false } = {}) {
    if (initial) setLoading(true);
    setListingsError("");
    setAppsError("");

    const [meRes, statsRes, listingsRes, appsRes] = await Promise.allSettled([
      apiRequest("/users/me"),
      fetchAdminStats(),
      apiRequest("/admin/listings"),
      apiRequest("/admin/seller-applications"),
    ]);

    if (meRes.status === "fulfilled") {
      setProfile(meRes.value?.user || meRes.value || null);
    }

    if (statsRes.status === "fulfilled") {
      setStats(statsRes.value?.stats || statsRes.value);
    }

    if (listingsRes.status === "fulfilled") {
      const v = listingsRes.value;
      const list = Array.isArray(v)
        ? v
        : v?.listings || v?.data || v?.items || [];
      setListings(list);
    } else {
      const errMsg =
        listingsRes.reason?.message || "Failed to load listings queue.";
      setListingsError(errMsg);
      setListings([]);
    }

    if (appsRes.status === "fulfilled") {
      const v = appsRes.value;
      const apps = Array.isArray(v)
        ? v
        : v?.applications || v?.data || [];
      setSellerApps(apps);
    } else {
      setAppsError(
        appsRes.reason?.message || "Failed to load seller applications."
      );
      setSellerApps([]);
    }

    if (initial) setLoading(false);
  }

  useEffect(() => {
    if (didLoadRef.current) return;
    didLoadRef.current = true;
    loadAdminData({ initial: true });
  }, []);

  async function moderateListing(id, status) {
    setNotice("");
    setBusyId(id);
    try {
      await apiRequest(`/admin/listings/${id}`, {
        method: "PATCH",
        body: { status },
      });
      setNotice(`Listing marked as ${status}.`);
      await loadAdminData();
    } catch (err) {
      setNotice(err?.message || "Listing moderation failed.");
    } finally {
      setBusyId("");
    }
  }

  async function reviewSeller(appId, decision) {
    setNotice("");
    setBusyId(appId);
    try {
      await apiRequest(`/admin/seller-applications/${appId}`, {
        method: "PATCH",
        body: { status: decision },
      });
      setNotice(`Seller application ${decision}.`);
      await loadAdminData();
    } catch (err) {
      setNotice(err?.message || "Seller review failed.");
    } finally {
      setBusyId("");
    }
  }

  const revenueValue =
    stats?.orderSummary?.totalRevenue ??
    stats?.totalRevenue ??
    stats?.revenue?.total ??
    stats?.revenue ??
    stats?.totalSales ??
    0;

  const totalOrdersCount =
    stats?.orderSummary?.totalOrders ?? stats?.totalOrders ?? 0;

  const totalUsersCount =
    stats?.totalUsers ??
    (Array.isArray(stats?.userCounts)
      ? stats.userCounts.reduce((sum, item) => sum + (item.count || 0), 0)
      : 0);

  const pendingSellersCount =
    stats?.sellerSummary?.pending ??
    stats?.pendingSellers ??
    stats?.pendingSellerApps ??
    sellerApps.filter((a) => a.status === "pending").length;

  const approvedSellersCount =
    stats?.sellerSummary?.approved ??
    sellerApps.filter((a) => a.status === "approved").length;

  const totalSellersCount =
    stats?.sellerSummary?.total ?? pendingSellersCount + approvedSellersCount;

  const listingStatusMap = useMemo(() => {
    if (stats?.listingSummary) {
      return {
        active: stats.listingSummary.active ?? 0,
        pending: stats.listingSummary.pending ?? 0,
        sold: stats.listingSummary.sold ?? 0,
      };
    }
    const dist = Array.isArray(stats?.listingStatusDist)
      ? stats.listingStatusDist
      : [];
    const map = Object.fromEntries(
      dist.map((item) => [String(item.status || "").toLowerCase(), item.count || 0])
    );
    return {
      active: (map.active || 0) + (map.approved || 0),
      pending: map.pending || 0,
      sold: map.sold || 0,
    };
  }, [stats]);

  const listingsCount =
    stats?.listingSummary?.total ??
    stats?.totalListings ??
    (Array.isArray(stats?.listingStatusDist)
      ? stats.listingStatusDist.reduce((sum, item) => sum + (item.count || 0), 0)
      : listings.length);

  const combinedMonthlyTrends = useMemo(() => {
    const orderTrends = Array.isArray(stats?.monthlyTrends)
      ? stats.monthlyTrends
      : [];
    const listingTrends = Array.isArray(stats?.monthlyListingTrends)
      ? stats.monthlyListingTrends
      : [];

    const bucket = new Map();

    for (const row of orderTrends) {
      const key = `${row.year}-${row.month}`;
      bucket.set(key, {
        key,
        year: row.year,
        month: row.month,
        orders: Number(row.orders || 0),
        revenue: Number(row.revenue || 0),
        listings: 0,
      });
    }

    for (const row of listingTrends) {
      const key = `${row.year}-${row.month}`;
      const existing = bucket.get(key) || {
        key,
        year: row.year,
        month: row.month,
        orders: 0,
        revenue: 0,
        listings: 0,
      };
      existing.listings = Number(row.listings || 0);
      bucket.set(key, existing);
    }

    return Array.from(bucket.values()).sort((a, b) =>
      a.year !== b.year ? a.year - b.year : a.month - b.month
    );
  }, [stats]);

  return (
    <DashShell
      title="Admin Control"
      subtitle="Platform aggregation KPIs, seller approvals, and listing moderation."
      role="admin"
      userProfile={profile}
      navItems={ADMIN_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      {/* KPI Strip */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Users
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#13221c]">
            {Number(totalUsersCount).toLocaleString()}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Sellers
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#13221c]">
            {Number(totalSellersCount).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#13221c]/65">
            Pending: {pendingSellersCount} · Approved: {approvedSellersCount}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Listings
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#13221c]">
            {Number(listingsCount).toLocaleString()}
          </p>
          <p className="mt-1 text-[11px] text-[#13221c]/65">
            Active: {listingStatusMap.active} · Pending: {listingStatusMap.pending} · Sold:{" "}
            {listingStatusMap.sold}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Orders
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#13221c]">
            {Number(totalOrdersCount).toLocaleString()}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Total Revenue
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#b84a27]">
            ৳{Number(revenueValue).toLocaleString()}
          </p>
        </div>

        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
            Pending Sellers
          </p>
          <p className="mt-2 font-mono text-2xl font-black text-[#13221c]">
            {Number(pendingSellersCount).toLocaleString()}
          </p>
        </div>
      </div>

      {/* Monthly Listing & Order Trends */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-black">Monthly Listing &amp; Order Trends</h2>
          <span className="text-xs font-bold text-[#13221c]/60">
            {combinedMonthlyTrends.length} months
          </span>
        </div>

        {loading ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : combinedMonthlyTrends.length ? (
          <div className="mt-3 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {combinedMonthlyTrends.map((row) => (
              <div
                key={row.key}
                className="rounded-2xl border border-[#e3dacb] bg-[#fffdf9] px-4 py-3 text-xs"
              >
                <p className="font-black text-[#13221c]">
                  {formatMonthLabel(row.year, row.month)}
                </p>
                <p className="mt-1 text-[#13221c]/70">
                  Listings: <span className="font-mono font-bold">{row.listings}</span> · Orders:{" "}
                  <span className="font-mono font-bold">{row.orders}</span>
                </p>
                <p className="mt-0.5 text-[#b84a27]">
                  Revenue: <span className="font-mono font-bold">৳{row.revenue.toLocaleString()}</span>
                </p>
              </div>
            ))}
          </div>
        ) : (
          <p className="mt-3 text-xs text-[#13221c]/60">
            No monthly trend records yet.
          </p>
        )}
      </div>

      {/* Admin Sections */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Management Sections</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {ADMIN_SECTIONS.map((sec) => (
            <Link
              key={sec.href}
              href={sec.href}
              className="group rounded-2xl border border-[#e3dacb] bg-[#fffdf9] p-4 transition hover:border-[#13221c]"
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-black text-[#13221c]">{sec.label}</p>
                <ArrowUpRight className="h-4 w-4 text-[#13221c]/50 transition group-hover:text-[#b84a27]" />
              </div>
              <p className="mt-1 text-xs text-[#13221c]/65">{sec.desc}</p>
            </Link>
          ))}
        </div>
      </div>

      {/* Seller Applications */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Seller Applications</h2>
        {appsError ? (
          <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {appsError}
          </div>
        ) : null}
        {loading ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : (
          <div className="mt-3 space-y-2.5">
            {sellerApps.length ? (
              sellerApps.map((app) => {
                const id = app._id || app.id;
                const isApproved = app.status === "approved";
                const isRejected = app.status === "rejected";
                const isBusy = busyId === id;

                return (
                  <div
                    key={id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs transition ${
                      isApproved
                        ? "border-emerald-200 bg-emerald-50/40"
                        : isRejected
                          ? "border-red-200 bg-red-50/30"
                          : "border-[#e3dacb] bg-[#fffdf9]"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-[#13221c]">
                          {app.shopName || app.businessName || "Shop"}
                        </p>
                        <StatusBadge status={app.status} />
                      </div>
                      {app.user?.email ? (
                        <p className="text-[#13221c]/65">{app.user.email}</p>
                      ) : null}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy || isApproved}
                        onClick={() => reviewSeller(id, "approved")}
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-bold transition ${
                          isApproved
                            ? "cursor-default bg-emerald-600 text-white"
                            : "bg-[#13221c] text-[#fffdf9] hover:bg-emerald-700 disabled:opacity-50"
                        }`}
                      >
                        {isApproved ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approved
                          </>
                        ) : (
                          "Approve"
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isRejected}
                        onClick={() => reviewSeller(id, "rejected")}
                        className={`rounded-full border px-3.5 py-1.5 font-bold transition ${
                          isRejected
                            ? "cursor-default border-red-300 bg-red-100 text-red-700"
                            : "border-[#e3dacb] hover:border-red-300 hover:text-red-700 disabled:opacity-50"
                        }`}
                      >
                        {isRejected ? "Rejected" : "Reject"}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#13221c]/60">
                No seller applications loaded.
              </p>
            )}
          </div>
        )}
      </div>

      {/* Listings Queue */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-black">Listings Queue</h2>
          <span className="text-xs font-bold text-[#13221c]/60">
            {listings.length} items
          </span>
        </div>

        {listingsError ? (
          <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {listingsError}
          </div>
        ) : null}

        {loading ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : (
          <div className="mt-3 space-y-2.5">
            {listings.length ? (
              listings.map((item) => {
                const id = item._id || item.id;
                const isApproved =
                  item.status === "approved" || item.status === "active";
                const isRejected = item.status === "rejected";
                const isBusy = busyId === id;

                return (
                  <div
                    key={id}
                    className={`flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-4 py-3.5 text-xs transition ${
                      isApproved
                        ? "border-emerald-200 bg-emerald-50/40"
                        : isRejected
                          ? "border-red-200 bg-red-50/30"
                          : "border-[#e3dacb] bg-[#fffdf9]"
                    }`}
                  >
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-sm font-black text-[#13221c]">
                          {item.title}
                        </p>
                        <StatusBadge status={item.status} />
                      </div>
                      <p className="text-[#13221c]/65">
                        ৳{Number(item.price || 0).toLocaleString()}
                        {item.seller?.shopName
                          ? ` · ${item.seller.shopName}`
                          : ""}
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        disabled={isBusy || isApproved}
                        onClick={() => moderateListing(id, "approved")}
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 font-bold transition ${
                          isApproved
                            ? "cursor-default bg-emerald-600 text-white"
                            : "bg-[#b84a27] text-[#fffdf9] hover:bg-emerald-700 disabled:opacity-50"
                        }`}
                      >
                        {isApproved ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Approved
                          </>
                        ) : (
                          "Approve"
                        )}
                      </button>

                      <button
                        type="button"
                        disabled={isBusy || isRejected}
                        onClick={() => moderateListing(id, "rejected")}
                        className={`rounded-full border px-3.5 py-1.5 font-bold transition ${
                          isRejected
                            ? "cursor-default border-red-300 bg-red-100 text-red-700"
                            : "border-[#e3dacb] hover:border-red-300 hover:text-red-700 disabled:opacity-50"
                        }`}
                      >
                        {isRejected ? "Rejected" : "Reject"}
                      </button>
                    </div>
                  </div>
                );
              })
            ) : (
              <p className="text-xs text-[#13221c]/60">
                No listings found in queue.
              </p>
            )}
          </div>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminDashboardPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminDashboardContent />
    </AuthGuard>
  );
}