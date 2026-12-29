"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Sparkles, Clock, ShieldCheck } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { SELLER_NAV } from "@/lib/dashboardNav";

const OBJECT_ID_REGEX = /^[a-fA-F0-9]{24}$/;

function isValidObjectId(value) {
  return typeof value === "string" && OBJECT_ID_REGEX.test(value.trim());
}

function SellerDashboardContent() {
  const [profile, setProfile] = useState(null);
  const [application, setApplication] = useState(null);
  const [stats, setStats] = useState(null);
  const [categories, setCategories] = useState([]);
  const [listings, setListings] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [categoryId, setCategoryId] = useState("");
  const [categoryNameInput, setCategoryNameInput] = useState("Electronics");
  const [condition, setCondition] = useState("used");
  const [location, setLocation] = useState("Dhaka");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");

  const isApprovedSeller =
    profile?.role === "admin" ||
    (profile?.role === "seller" &&
      (profile?.isVerifiedSeller || profile?.sellerStatus === "approved"));

  async function loadCategories() {
    const paths = [
      "/categories",
      "/listings/categories",
      "/dashboard/categories",
    ];

    for (const path of paths) {
      try {
        const res = await apiRequest(path, { auth: false });
        const rawList = Array.isArray(res)
          ? res
          : res?.categories || res?.data || [];
        const validList = rawList.filter((c) =>
          isValidObjectId(c?._id || c?.id)
        );
        if (validList.length) {
          setCategories(validList);
          const firstId = String(validList[0]._id || validList[0].id);
          setCategoryId((prev) => (isValidObjectId(prev) ? prev : firstId));
          return;
        }
      } catch {
        // try next path
      }
    }

    setCategories([]);
    setCategoryId("");
  }

  async function loadSellerWorkspace() {
    setLoading(true);
    try {
      const [meRes, appRes, statsRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/seller-application/me"),
        apiRequest("/stats"),
      ]);

      const userDoc =
        meRes.status === "fulfilled"
          ? meRes.value?.user || meRes.value
          : null;
      setProfile(userDoc);

      if (appRes.status === "fulfilled") {
        setApplication(appRes.value?.application || null);
      }

      if (statsRes.status === "fulfilled") {
        setStats(statsRes.value?.stats || statsRes.value || null);
      }

      const canLoadListings =
        userDoc?.role === "admin" ||
        (userDoc?.role === "seller" &&
          (userDoc?.isVerifiedSeller || userDoc?.sellerStatus === "approved"));

      if (canLoadListings) {
        const [mineRes, salesRes] = await Promise.allSettled([
          apiRequest("/listings?mine=true"),
          apiRequest("/orders/sales"),
        ]);

        if (mineRes.status === "fulfilled") {
          const raw = mineRes.value;
          setListings(
            Array.isArray(raw) ? raw : raw?.listings || raw?.data || []
          );
        } else {
          try {
            const fallbackRes = await apiRequest("/listings/my");
            setListings(
              Array.isArray(fallbackRes)
                ? fallbackRes
                : fallbackRes?.listings || fallbackRes?.data || []
            );
          } catch {
            setListings([]);
          }
        }

        if (salesRes.status === "fulfilled") {
          const raw = salesRes.value;
          setSalesOrders(
            Array.isArray(raw) ? raw : raw?.orders || raw?.data || []
          );
        } else {
          setSalesOrders([]);
        }
      } else {
        setListings([]);
        setSalesOrders([]);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
    loadSellerWorkspace();
  }, []);

  async function handleGenerateDraft() {
    if (!title.trim()) {
      setNotice("Enter a title first so Gemini can draft a description.");
      return;
    }
    setDrafting(true);
    setNotice("");
    try {
      const res = await apiRequest("/ai/listing-draft", {
        method: "POST",
        body: { title: title.trim(), condition, location, notes: description },
      });
      const draft = res?.draft || res?.fallback || {};
      if (draft.description) setDescription(draft.description);
      if (draft.suggestedPriceBDT && !price) {
        setPrice(String(draft.suggestedPriceBDT));
      }
      setNotice("AI draft applied.");
    } catch (err) {
      setNotice(err?.message || "AI draft unavailable.");
    } finally {
      setDrafting(false);
    }
  }

  async function handleCreateListing(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");

    const cleanCategoryId = isValidObjectId(categoryId)
      ? categoryId.trim()
      : "";
    const selectedCategory = categories.find(
      (c) => String(c._id || c.id) === cleanCategoryId
    );
    const categoryName = (
      selectedCategory?.name ||
      categoryNameInput ||
      ""
    ).trim();

    if (!cleanCategoryId && !categoryName) {
      setSaving(false);
      setNotice("Please select or enter a category.");
      return;
    }

    try {
      await apiRequest("/listings", {
        method: "POST",
        body: {
          title: title.trim(),
          price: Number(price),
          stock: Math.max(1, Number(stock) || 1),
          ...(cleanCategoryId
            ? { category: cleanCategoryId, categoryId: cleanCategoryId }
            : { categoryName }),
          condition,
          location: location.trim(),
          description: description.trim(),
          images: imageUrl.trim() ? [imageUrl.trim()] : [],
        },
      });
      setNotice("Listing submitted (pending admin approval).");
      setTitle("");
      setPrice("");
      setStock("1");
      setImageUrl("");
      setDescription("");
      await loadSellerWorkspace();
    } catch (err) {
      setNotice(
        err?.data?.message ||
          err?.message ||
          "Could not create listing (check category in DB or seller approval)."
      );
    } finally {
      setSaving(false);
    }
  }

  const distMap = Array.isArray(stats?.listingStatusDist)
    ? Object.fromEntries(
        stats.listingStatusDist.map((d) => [
          String(d.status || "").toLowerCase(),
          Number(d.count || 0),
        ])
      )
    : {};

  const hasSellerListings = listings.length > 0;
  const activeCount = hasSellerListings
    ? listings.filter((l) =>
        ["active", "approved"].includes(String(l.status || "").toLowerCase())
      ).length
    : (distMap.active || 0) + (distMap.approved || 0);
  const pendingCount = hasSellerListings
    ? listings.filter((l) =>
        [
          "pending",
          "pending_approval",
          "under_review",
          "draft",
        ].includes(String(l.status || "pending").toLowerCase())
      ).length
    : (distMap.pending || 0) + (distMap.draft || 0);
  const soldCount = hasSellerListings
    ? listings.filter(
        (l) => String(l.status || "").toLowerCase() === "sold"
      ).length
    : distMap.sold || 0;
  const totalListings = hasSellerListings
    ? listings.length
    : activeCount + pendingCount + soldCount;

  const totalOrdersReceived =
    stats?.summary?.totalOrdersReceived ?? salesOrders.length;
  const totalSalesRevenue =
    stats?.summary?.totalRevenue ??
    salesOrders
      .filter((o) => (o.paymentStatus || "").toLowerCase() === "paid")
      .reduce((sum, o) => sum + Number(o.totalAmount ?? o.amount ?? 0), 0);
  const pendingShipments =
    stats?.summary?.pendingShipments ??
    salesOrders.filter(
      (o) =>
        (o.paymentStatus || "").toLowerCase() === "paid" &&
        ["placed", "processing"].includes(
          String(o.orderStatus || o.status || "").toLowerCase()
        )
    ).length;

  const recentOrders = salesOrders.slice(0, 5);

  return (
    <DashShell
      title="Seller Studio"
      subtitle="Draft listings with Gemini, publish for moderation, and track status."
      role="seller"
      userProfile={profile}
      navItems={SELLER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <div className="h-44 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
      ) : !isApprovedSeller ? (
        <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-[#d49b27]/20 px-3 py-1 text-xs font-bold text-[#13221c]">
            <Clock className="h-3.5 w-3.5 text-[#b84a27]" />
            Status:{" "}
            {application?.status || profile?.sellerStatus || "pending"}
          </div>
          <h2 className="mt-3 text-xl font-black">Seller Approval Pending</h2>
          <p className="mt-1 text-xs text-[#13221c]/70">
            Your shop (
            {application?.shopName || profile?.shopName || "Application"}) is
            awaiting admin verification. Listing creation unlocks once approved.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link
              href="/dashboard/user"
              className="rounded-full bg-[#13221c] px-4 py-2 text-xs font-bold text-[#fffdf9]"
            >
              Back to Buyer Desk
            </Link>
            <Link
              href="/listings"
              className="rounded-full border border-[#e3dacb] px-4 py-2 text-xs font-bold"
            >
              Browse Marketplace
            </Link>
          </div>
        </div>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
              <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
                Total Listings
              </p>
              <p className="mt-2 font-mono text-2xl font-black">
                {totalListings}
              </p>
              <p className="mt-1 text-[11px] text-[#13221c]/65">
                Active: {activeCount} · Pending: {pendingCount} · Sold:{" "}
                {soldCount}
              </p>
            </div>
            <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
              <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
                Orders Received
              </p>
              <p className="mt-2 font-mono text-2xl font-black">
                {totalOrdersReceived}
              </p>
            </div>
            <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
              <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
                Sales Revenue
              </p>
              <p className="mt-2 font-mono text-2xl font-black text-[#b84a27]">
                ৳{Number(totalSalesRevenue).toLocaleString()}
              </p>
            </div>
            <div className="rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-5">
              <p className="text-[11px] font-bold uppercase text-[#13221c]/60">
                Pending Shipments
              </p>
              <p className="mt-2 font-mono text-2xl font-black">
                {pendingShipments}
              </p>
              <p className="mt-1 inline-flex items-center gap-1 text-[11px] text-[#13221c]/65">
                <ShieldCheck className="h-3.5 w-3.5 text-[#b84a27]" />
                {profile?.role === "admin"
                  ? "Admin Override"
                  : "Approved Seller"}
              </p>
            </div>
          </div>

          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-lg font-black">Recent Orders</h2>
              <Link
                href="/dashboard/seller/sales"
                className="text-xs font-bold text-[#b84a27] hover:underline"
              >
                View All →
              </Link>
            </div>

            {recentOrders.length ? (
              <div className="mt-4 space-y-2">
                {recentOrders.map((order) => {
                  const orderId = order._id || order.id;
                  const amount = Number(order.totalAmount ?? order.amount ?? 0);
                  return (
                    <div
                      key={orderId}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                    >
                      <div>
                        <p className="font-bold">
                          {order.listing?.title ||
                            `Order #${String(orderId).slice(-6)}`}
                        </p>
                        <p className="text-[#13221c]/65">
                          Buyer: {order.buyer?.name || order.buyer?.email || "Buyer"}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="font-mono font-bold">
                          ৳{amount.toLocaleString()}
                        </span>
                        <span className="rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold uppercase">
                          {order.orderStatus || order.status || "placed"}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="mt-4 text-xs text-[#13221c]/60">
                No recent orders yet.
              </p>
            )}
          </div>

          <form
            onSubmit={handleCreateListing}
            className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-lg font-black">Create Listing</h2>
              <button
                type="button"
                onClick={handleGenerateDraft}
                disabled={drafting}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#d49b27]/20 px-3.5 py-1.5 text-xs font-bold text-[#13221c] hover:bg-[#d49b27]/35 disabled:opacity-60"
              >
                <Sparkles className="h-3.5 w-3.5 text-[#b84a27]" />
                {drafting ? "Drafting..." : "AI Draft"}
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Item title (e.g. ThinkPad T480)"
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <input
                type="number"
                required
                min={1}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                placeholder="Price in BDT"
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <input
                type="number"
                required
                min={1}
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                placeholder="Stock (e.g. 1)"
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />

              {categories.length ? (
                <select
                  required
                  value={categoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
                >
                  {categories.map((cat) => {
                    const id = String(cat._id || cat.id);
                    return (
                      <option key={id} value={id}>
                        {cat.name}
                      </option>
                    );
                  })}
                </select>
              ) : (
                <input
                  type="text"
                  required
                  value={categoryNameInput}
                  onChange={(e) => setCategoryNameInput(e.target.value)}
                  placeholder="Category name (e.g. Electronics)"
                  className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
                />
              )}

              <select
                value={condition}
                onChange={(e) => setCondition(e.target.value)}
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="used">Used</option>
                <option value="refurbished">Refurbished</option>
              </select>
              <input
                type="text"
                required
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                placeholder="Location (e.g. Dhaka)"
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <input
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="Image URL (optional)"
                className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
            </div>

            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Description..."
              className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            />

            <button
              type="submit"
              disabled={saving}
              className="rounded-full bg-[#13221c] px-6 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-60"
            >
              {saving ? "Publishing..." : "Submit for Approval"}
            </button>
          </form>

          <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
            <h2 className="text-lg font-black">
              My Listings ({listings.length})
            </h2>
            <div className="mt-4 space-y-2">
              {listings.map((item) => (
                <div
                  key={item._id || item.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <span className="font-bold">{item.title}</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono">
                      ৳{Number(item.price || 0).toLocaleString()}
                    </span>
                    <span className="rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold uppercase">
                      {item.status || "pending"}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </DashShell>
  );
}

export default function SellerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["seller", "admin"]} requireApprovedSeller>
      <SellerDashboardContent />
    </AuthGuard>
  );
}