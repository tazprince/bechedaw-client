"use client";

import { useEffect, useState } from "react";
import { Sparkles } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";

const SELLER_NAV = [
  { href: "/dashboard/seller", label: "Listings & Drafts" },
  { href: "/dashboard/user", label: "My Purchases" },
];

function SellerDashboardContent() {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [drafting, setDrafting] = useState(false);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [condition, setCondition] = useState("used");
  const [location, setLocation] = useState("Dhaka");
  const [imageUrl, setImageUrl] = useState("");
  const [description, setDescription] = useState("");

  async function loadSellerListings() {
    setLoading(true);
    try {
      const res = await apiRequest("/listings?mine=true");
      setListings(Array.isArray(res) ? res : res?.listings || res?.data || []);
    } catch {
      setListings([]);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadSellerListings();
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
      if (draft.suggestedPriceBDT && !price) setPrice(String(draft.suggestedPriceBDT));
      setNotice("AI draft applied.");
    } catch (err) {
      setNotice(err.message || "AI draft unavailable.");
    } finally {
      setDrafting(false);
    }
  }

  async function handleCreateListing(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      await apiRequest("/listings", {
        method: "POST",
        body: {
          title: title.trim(),
          price: Number(price),
          condition,
          location: location.trim(),
          description: description.trim(),
          images: imageUrl.trim() ? [imageUrl.trim()] : [],
        },
      });
      setNotice("Listing submitted (pending admin approval).");
      setTitle("");
      setPrice("");
      setImageUrl("");
      setDescription("");
      loadSellerListings();
    } catch (err) {
      setNotice(err.message || "Could not create listing (check seller approval).");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashShell
      title="Seller Studio"
      subtitle="Draft listings with Gemini, publish for moderation, and track status."
      navItems={SELLER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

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
        </div>

        <input
          type="url"
          value={imageUrl}
          onChange={(e) => setImageUrl(e.target.value)}
          placeholder="Image URL (optional)"
          className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />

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
        <h2 className="text-lg font-black">My Listings ({listings.length})</h2>
        {loading ? (
          <div className="mt-4 h-24 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : (
          <div className="mt-4 space-y-2">
            {listings.map((item) => (
              <div
                key={item._id || item.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
              >
                <span className="font-bold">{item.title}</span>
                <div className="flex items-center gap-3">
                  <span className="font-mono">৳{Number(item.price || 0).toLocaleString()}</span>
                  <span className="rounded-full bg-[#f6f2ea] px-2.5 py-0.5 font-bold uppercase">
                    {item.status || "pending"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </DashShell>
  );
}

export default function SellerDashboardPage() {
  return (
    <AuthGuard allowedRoles={["seller", "admin"]}>
      <SellerDashboardContent />
    </AuthGuard>
  );
}