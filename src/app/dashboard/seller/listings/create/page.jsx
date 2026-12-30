"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { SELLER_NAV } from "@/lib/dashboardNav";

const CONDITION_OPTIONS = [
  { value: "new", label: "New" },
  { value: "like-new", label: "Like New" },
  { value: "used", label: "Used" },
  { value: "refurbished", label: "Refurbished" },
];

function CreateListingContent() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "",
    condition: "new",
    price: "",
    stock: "1",
    location: "",
    imagesText: "",
  });
  const [loadingMeta, setLoadingMeta] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const [meRes, catRes] = await Promise.allSettled([
          apiRequest("/users/me"),
          apiRequest("/categories"),
        ]);

        if (!active) return;

        if (meRes.status === "fulfilled") {
          setProfile(meRes.value?.user || meRes.value || null);
        }

        if (catRes.status === "fulfilled") {
          const raw = catRes.value;
          const list = Array.isArray(raw)
            ? raw
            : raw?.categories || raw?.data || [];
          setCategories(list);
          if (list.length) {
            setForm((prev) => ({
              ...prev,
              category: prev.category || list[0]._id || list[0].id || "",
            }));
          }
        }
      } finally {
        if (active) setLoadingMeta(false);
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const isApprovedSeller =
    profile?.role === "seller" &&
    (profile?.sellerStatus === "approved" || profile?.isVerifiedSeller);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setNotice("");

    if (!isApprovedSeller) {
      setError("Your seller account must be approved before creating listings.");
      return;
    }

    const numericPrice = Number(form.price);
    if (!form.title.trim()) {
      setError("Title is required.");
      return;
    }
    if (!form.category) {
      setError("Please select a category.");
      return;
    }
    if (!numericPrice || numericPrice <= 0) {
      setError("Price must be greater than 0.");
      return;
    }

    const images = form.imagesText
      .split(/[\n,]/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      await apiRequest("/listings", {
        method: "POST",
        body: {
          title: form.title.trim(),
          description: form.description.trim(),
          category: form.category,
          condition: form.condition,
          price: numericPrice,
          stock: Math.max(1, Number(form.stock) || 1),
          location: form.location.trim(),
          images,
          status: "pending",
        },
      });
      setNotice("Listing submitted for admin approval (pending).");
      router.push("/dashboard/seller/listings");
      router.refresh();
    } catch (err) {
      setError(err?.message || "Failed to create listing.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <DashShell
      title="Create Listing"
      subtitle="New listings are saved as pending for admin approval."
      role="seller"
      userProfile={profile}
      navItems={SELLER_NAV}
    >
      {profile && !isApprovedSeller ? (
        <div className="rounded-3xl border border-amber-300 bg-amber-50 p-5 text-xs text-amber-900">
          <p className="text-sm font-black">Pending Seller Approval</p>
          <p className="mt-1">
            Status:{" "}
            <span className="font-bold uppercase">
              {profile?.sellerStatus || "pending"}
            </span>
            . You cannot publish listings until admin approves your seller
            application.
          </p>
        </div>
      ) : null}

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
      >
        {error ? (
          <div className="rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-bold text-red-700">
            {error}
          </div>
        ) : null}

        {notice ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-bold text-emerald-700">
            {notice}
          </div>
        ) : null}

        <div>
          <label className="block text-xs font-bold">Title</label>
          <input
            type="text"
            required
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="e.g. Sony WH-1000XM4 Headphones"
            className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-bold">Description</label>
          <textarea
            rows={4}
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Condition details, accessories, warranty..."
            className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs font-bold">Category</label>
            <select
              disabled={loadingMeta}
              value={form.category}
              onChange={(e) => setForm({ ...form, category: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
            >
              {categories.length ? (
                categories.map((cat) => {
                  const id = cat._id || cat.id;
                  return (
                    <option key={id} value={id}>
                      {cat.name}
                    </option>
                  );
                })
              ) : (
                <option value="">No categories loaded</option>
              )}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold">Condition</label>
            <select
              value={form.condition}
              onChange={(e) => setForm({ ...form, condition: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
            >
              {CONDITION_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div>
            <label className="block text-xs font-bold">Price (BDT)</label>
            <input
              type="number"
              min="1"
              step="any"
              required
              value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })}
              placeholder="12500"
              className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Stock</label>
            <input
              type="number"
              min="1"
              value={form.stock}
              onChange={(e) => setForm({ ...form, stock: e.target.value })}
              className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-bold">Location</label>
            <input
              type="text"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Dhaka / Dhanmondi"
              className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold">
            Image URLs (comma or new-line separated)
          </label>
          <textarea
            rows={2}
            value={form.imagesText}
            onChange={(e) => setForm({ ...form, imagesText: e.target.value })}
            placeholder="https://example.com/1.jpg, https://example.com/2.jpg"
            className="mt-1.5 w-full rounded-2xl border border-[#e3dacb] bg-white px-4 py-2.5 text-sm"
          />
        </div>

        <button
          type="submit"
          disabled={submitting || !isApprovedSeller}
          className="rounded-full bg-[#13221c] px-6 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
        >
          {submitting ? "Submitting..." : "Submit for Approval"}
        </button>
      </form>
    </DashShell>
  );
}

export default function CreateListingPage() {
  return (
    <AuthGuard allowedRoles={["seller"]}>
      <CreateListingContent />
    </AuthGuard>
  );
}