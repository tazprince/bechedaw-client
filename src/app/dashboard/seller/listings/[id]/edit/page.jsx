"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { SELLER_NAV } from "@/lib/dashboardNav";

function EditListingContent() {
  const params = useParams();
  const router = useRouter();
  const id = params?.id;

  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoryId, setCategoryId] = useState("");
  const [title, setTitle] = useState("");
  const [price, setPrice] = useState("");
  const [stock, setStock] = useState("1");
  const [condition, setCondition] = useState("used");
  const [location, setLocation] = useState("Dhaka");
  const [imagesText, setImagesText] = useState("");
  const [description, setDescription] = useState("");
  const [hasConfirmedOrders, setHasConfirmedOrders] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    if (!id) return;
    let active = true;
    (async () => {
      try {
        const [meRes, catRes, listingRes] = await Promise.allSettled([
          apiRequest("/users/me"),
          apiRequest("/categories"),
          apiRequest(`/listings/${id}`),
        ]);
        if (!active) return;
        if (meRes.status === "fulfilled") {
          setProfile(meRes.value?.user || meRes.value || null);
        }
        if (catRes.status === "fulfilled") {
          const raw = catRes.value;
          setCategories(
            Array.isArray(raw) ? raw : raw?.categories || raw?.data || []
          );
        }
        if (listingRes.status === "fulfilled") {
          const doc = listingRes.value?.listing || listingRes.value;
          if (doc) {
            setTitle(doc.title || "");
            setCategoryId(doc.category?._id || doc.category || "");
            setPrice(String(doc.price ?? ""));
            setStock(String(doc.stock ?? 1));
            setCondition(doc.condition || "used");
            setLocation(doc.location || "Dhaka");
            setImagesText(
              Array.isArray(doc.images) ? doc.images.join("\n") : ""
            );
            setDescription(doc.description || "");
            setHasConfirmedOrders(
              Boolean(
                doc.hasConfirmedOrders || (doc.confirmedOrdersCount ?? 0) > 0
              )
            );
          }
        }
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
    };
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    const images = imagesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      await apiRequest(`/listings/${id}`, {
        method: "PATCH",
        body: {
          title: title.trim(),
          category: categoryId || undefined,
          price: Number(price),
          stock: Number(stock) || 1,
          condition,
          location: location.trim(),
          description: description.trim(),
          images,
        },
      });
      setNotice("Listing updated.");
      router.push("/dashboard/seller/listings");
    } catch (err) {
      setNotice(err?.message || "Could not update listing.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashShell
      title="Edit Listing"
      subtitle="Update listing details, pricing, stock, and images."
      role="seller"
      userProfile={profile}
      navItems={SELLER_NAV}
    >
      {hasConfirmedOrders ? (
        <div className="rounded-2xl border border-amber-300 bg-amber-50 px-4 py-3 text-xs font-bold text-amber-900">
          This listing has confirmed orders—existing order history stays
          intact, so update price/stock carefully.
        </div>
      ) : null}

      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <div className="h-48 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
      ) : (
        <form
          onSubmit={handleSubmit}
          className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Title"
              className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            />
            <select
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            >
              <option value="">Select Category</option>
              {categories.map((cat) => {
                const cid = cat._id || cat.id;
                return (
                  <option key={cid} value={cid}>
                    {cat.name}
                  </option>
                );
              })}
            </select>
            <input
              type="number"
              required
              min={1}
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              placeholder="Price (BDT)"
              className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            />
            <input
              type="number"
              min={0}
              value={stock}
              onChange={(e) => setStock(e.target.value)}
              placeholder="Stock"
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
              placeholder="Location"
              className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
            />
          </div>

          <textarea
            rows={2}
            value={imagesText}
            onChange={(e) => setImagesText(e.target.value)}
            placeholder="Image URLs (comma or new-line separated)"
            className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
          />

          <textarea
            rows={4}
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Description"
            className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
          />

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#13221c] px-6 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-60"
          >
            {saving ? "Saving..." : "Save Changes"}
          </button>
        </form>
      )}
    </DashShell>
  );
}

export default function EditListingPage() {
  return (
    <AuthGuard allowedRoles={["seller"]}>
      <EditListingContent />
    </AuthGuard>
  );
}