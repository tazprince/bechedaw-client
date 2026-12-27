"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";

const ADMIN_NAV = [
  { href: "/dashboard/admin", label: "Overview & Moderation" },
  { href: "/listings", label: "Public Bazaar" },
];

function AdminDashboardContent() {
  const [stats, setStats] = useState(null);
  const [listings, setListings] = useState([]);
  const [sellerApps, setSellerApps] = useState([]);
  const [notice, setNotice] = useState("");

  async function loadAdminData() {
    try {
      const [statsRes, listingsRes, appsRes] = await Promise.allSettled([
        apiRequest("/admin/stats"),
        apiRequest("/admin/listings"),
        apiRequest("/admin/seller-applications"),
      ]);

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value?.stats || statsRes.value);
      }
      if (listingsRes.status === "fulfilled") {
        const v = listingsRes.value;
        setListings(Array.isArray(v) ? v : v?.listings || v?.data || []);
      }
      if (appsRes.status === "fulfilled") {
        const v = appsRes.value;
        setSellerApps(Array.isArray(v) ? v : v?.applications || v?.data || []);
      }
    } catch {
      // handled per-settled promise
    }
  }

  useEffect(() => {
    loadAdminData();
  }, []);

  async function moderateListing(id, status) {
    setNotice("");
    try {
      await apiRequest(`/admin/listings/${id}/status`, {
        method: "PATCH",
        body: { status },
      });
      setNotice(`Listing marked as ${status}.`);
      loadAdminData();
    } catch (err) {
      setNotice(err.message || "Moderation failed.");
    }
  }

  async function reviewSeller(appId, decision) {
    setNotice("");
    try {
      await apiRequest(`/admin/seller-applications/${appId}`, {
        method: "PATCH",
        body: { status: decision },
      });
      setNotice(`Seller application ${decision}.`);
      loadAdminData();
    } catch (err) {
      setNotice(err.message || "Seller review failed.");
    }
  }

  return (
    <DashShell
      title="Admin Control"
      subtitle="Platform aggregation KPIs, seller approvals, and listing moderation."
      navItems={ADMIN_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">Revenue</p>
          <p className="mt-2 font-mono text-2xl font-black text-[#b84a27]">
            ৳{Number(stats?.totalRevenue || 0).toLocaleString()}
          </p>
        </div>
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">Listings</p>
          <p className="mt-2 font-mono text-2xl font-black">
            {stats?.totalListings ?? listings.length}
          </p>
        </div>
        <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
          <p className="text-[11px] font-bold uppercase text-[#13221c]/60">Pending Sellers</p>
          <p className="mt-2 font-mono text-2xl font-black">
            {stats?.pendingSellers ?? sellerApps.filter((a) => a.status === "pending").length}
          </p>
        </div>
      </div>

      {/* Seller Applications */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Seller Applications</h2>
        <div className="mt-3 space-y-2">
          {sellerApps.length ? (
            sellerApps.map((app) => (
              <div
                key={app._id || app.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold">{app.businessName || "Shop"}</p>
                  <p className="text-[#13221c]/60">Status: {app.status}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => reviewSeller(app._id || app.id, "approved")}
                    className="rounded-full bg-[#13221c] px-3 py-1 font-bold text-[#fffdf9]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => reviewSeller(app._id || app.id, "rejected")}
                    className="rounded-full border border-[#e3dacb] px-3 py-1 font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[#13221c]/60">No seller applications loaded.</p>
          )}
        </div>
      </div>

      {/* Listings Moderation */}
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Listings Queue</h2>
        <div className="mt-3 space-y-2">
          {listings.length ? (
            listings.map((item) => (
              <div
                key={item._id || item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
              >
                <div>
                  <p className="font-bold">{item.title}</p>
                  <p className="text-[#13221c]/60">
                    ৳{Number(item.price || 0).toLocaleString()} · {item.status}
                  </p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => moderateListing(item._id || item.id, "approved")}
                    className="rounded-full bg-[#b84a27] px-3 py-1 font-bold text-[#fffdf9]"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => moderateListing(item._id || item.id, "rejected")}
                    className="rounded-full border border-[#e3dacb] px-3 py-1 font-bold"
                  >
                    Reject
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-xs text-[#13221c]/60">No listings loaded.</p>
          )}
        </div>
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