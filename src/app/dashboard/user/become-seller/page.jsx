"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { BUYER_NAV } from "@/lib/dashboardNav";

function BecomeSellerContent() {
  const router = useRouter();
  const [profile, setProfile] = useState(null);
  const [application, setApplication] = useState(null);
  const [shopName, setShopName] = useState("");
  const [phone, setPhone] = useState("");
  const [businessDescription, setBusinessDescription] = useState("");
  const [documentUrl, setDocumentUrl] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [notice, setNotice] = useState("");

  async function loadStatus() {
    setLoading(true);
    try {
      const [meRes, appRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/seller-application/me"),
      ]);

      let userDoc = null;
      if (meRes.status === "fulfilled") {
        userDoc = meRes.value?.user || meRes.value || null;
        setProfile(userDoc);
      }

      const appDoc =
        appRes.status === "fulfilled"
          ? appRes.value?.application || appRes.value || null
          : null;
      setApplication(appDoc);

      if (appDoc) {
        setShopName((prev) => prev || appDoc.shopName || "");
        setPhone((prev) => prev || appDoc.phone || "");
        setBusinessDescription((prev) => prev || appDoc.reason || "");
        setDocumentUrl((prev) => prev || appDoc.nidOrLicense || "");
      }

      if (
        userDoc?.role === "seller" &&
        userDoc?.sellerStatus === "approved"
      ) {
        router.replace("/dashboard/seller");
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
  }, []);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setNotice("");
    try {
      const cleanDesc = businessDescription.trim();
      const cleanDoc = documentUrl.trim();

      await apiRequest("/seller-application", {
        method: "POST",
        body: {
          shopName: shopName.trim(),
          phone: phone.trim(),
          businessDescription: cleanDesc,
          reason: cleanDesc,
          documentUrl: cleanDoc,
          nidOrLicense: cleanDoc,
        },
      });
      setNotice("Seller application submitted for admin review.");
      await loadStatus();
    } catch (err) {
      setNotice(err?.message || "Failed to submit seller application.");
    } finally {
      setSubmitting(false);
    }
  }

  const currentStatus =
    application?.status || profile?.sellerStatus || null;

  return (
    <DashShell
      title="Become a Seller"
      subtitle="Apply to open your shop on Bechedaw. Admin approval unlocks Seller Studio."
      role="buyer"
      userProfile={profile}
      navItems={BUYER_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      {loading ? (
        <div className="h-40 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
      ) : (
        <>
          {currentStatus ? (
            <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
              <p className="text-xs font-bold uppercase text-[#13221c]/60">
                Application Status
              </p>
              <p className="mt-1 text-lg font-black uppercase text-[#b84a27]">
                {currentStatus}
              </p>
              {application?.shopName ? (
                <p className="mt-1 text-xs text-[#13221c]/70">
                  Shop: {application.shopName}
                </p>
              ) : null}
              {currentStatus === "rejected" && application?.adminNote ? (
                <p className="mt-2 text-xs font-semibold text-red-700">
                  Admin Note: {application.adminNote}
                </p>
              ) : null}
            </div>
          ) : null}

          {currentStatus !== "pending" ? (
            <form
              onSubmit={handleSubmit}
              className="space-y-4 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
            >
              <h2 className="text-lg font-black">Seller Application Form</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  required
                  value={shopName}
                  onChange={(e) => setShopName(e.target.value)}
                  placeholder="Shop / Business Name"
                  className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
                />
                <input
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
                />
              </div>
              <input
                type="url"
                value={documentUrl}
                onChange={(e) => setDocumentUrl(e.target.value)}
                placeholder="NID / Trade License Document URL (optional)"
                className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <textarea
                rows={3}
                required
                value={businessDescription}
                onChange={(e) => setBusinessDescription(e.target.value)}
                placeholder="Describe what you plan to sell..."
                className="w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
              />
              <button
                type="submit"
                disabled={submitting}
                className="rounded-full bg-[#b84a27] px-6 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#9c3c1e] disabled:opacity-50"
              >
                {submitting ? "Submitting..." : "Submit Application"}
              </button>
            </form>
          ) : null}
        </>
      )}
    </DashShell>
  );
}

export default function BecomeSellerPage() {
  return (
    <AuthGuard allowedRoles={["buyer", "user"]}>
      <BecomeSellerContent />
    </AuthGuard>
  );
}