"use client";

import { useEffect, useState } from "react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function BuyerProfileContent() {
  const [profile, setProfile] = useState(null);
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/users/me");
        const doc = res?.user || res || null;
        if (!active || !doc) return;
        setProfile(doc);
        setName(doc.name || "");
        setImage(doc.image || "");
        setPhone(doc.phone || "");
        setAddress(doc.address || "");
      } catch {
        // handled by guard
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  async function handleSave(e) {
    e.preventDefault();
    setSaving(true);
    setNotice("");
    try {
      const res = await apiRequest("/users/me", {
        method: "PATCH",
        body: {
          name: name.trim(),
          image: image.trim(),
          phone: phone.trim(),
          address: address.trim(),
        },
      });
      const updated = res?.user || res || null;
      if (updated) setProfile(updated);
      setNotice("Profile updated.");
    } catch (err) {
      setNotice(err?.message || "Could not update profile.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <DashShell
      title="Profile Management"
      subtitle="Update your name, profile image, phone number, and delivery address."
      role="buyer"
      userProfile={profile}
      navItems={BUYER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <form
        onSubmit={handleSave}
        className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
      >
        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full Name"
            className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
          />
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="Phone Number"
            className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
          />
        </div>

        <input
          type="url"
          value={image}
          onChange={(e) => setImage(e.target.value)}
          placeholder="Profile Image URL"
          className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />

        <input
          type="text"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          placeholder="Delivery Address"
          className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />

        <button
          type="submit"
          disabled={saving}
          className="rounded-full bg-[#13221c] px-6 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save Profile"}
        </button>
      </form>
    </DashShell>
  );
}

export default function BuyerProfilePage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <BuyerProfileContent />
    </AuthGuard>
  );
}