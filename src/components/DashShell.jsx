"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Menu, X, LogOut } from "lucide-react";
import Navbar from "@/components/Navbar";
import { authClient } from "@/lib/auth-client";
import { apiRequest, clearApiTokenCache } from "@/lib/api";

function getInitials(name = "", email = "") {
  const source = (name || email || "U").trim();
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}

export default function DashShell({
  title,
  subtitle,
  role = "buyer",
  userProfile = null,
  navItems = [],
  children,
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profile, setProfile] = useState(userProfile);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    if (userProfile) {
      setProfile(userProfile);
      return;
    }

    let active = true;
    (async () => {
      try {
        const res = await apiRequest("/users/me");
        const doc = res?.user || res || null;
        if (active && doc) {
          setProfile(doc);
        }
      } catch {
        // ignore if handled by AuthGuard
      }
    })();

    return () => {
      active = false;
    };
  }, [userProfile]);

  const effectiveRole = profile?.role || role || "buyer";
  const normalizedRole =
    effectiveRole === "admin"
      ? "admin"
      : effectiveRole === "seller"
        ? "seller"
        : "user";

  const roleLabel =
    normalizedRole === "admin"
      ? "Admin Desk"
      : normalizedRole === "seller"
        ? "Seller Desk"
        : "Buyer Desk";

  const sellerBadge =
    normalizedRole === "seller"
      ? profile?.sellerStatus === "approved" || profile?.isVerifiedSeller
        ? "Verified Seller"
        : "Pending Approval"
      : null;

  const displayName =
    profile?.name ||
    (profile?.email ? profile.email.split("@")[0] : "Member");
  const displayEmail = profile?.email || "";
  const avatarUrl = profile?.image || profile?.profileImage || "";
  const profileHref =
    normalizedRole === "admin"
      ? "/dashboard/admin/profile"
      : normalizedRole === "seller"
        ? "/dashboard/seller/profile"
        : "/dashboard/user/profile";

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await authClient.signOut?.().catch(() => {});
      clearApiTokenCache();
      router.replace("/login");
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar />

      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 pt-6 lg:grid-cols-12 lg:pt-8">
        {/* Mobile Sidebar Toggle */}
        <div className="flex items-center justify-between rounded-2xl border border-[#e3dacb] bg-[#fffdf9] px-4 py-3 lg:hidden">
          <div className="flex items-center gap-2.5 min-w-0">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="h-8 w-8 rounded-full object-cover border border-[#e3dacb]"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#13221c] text-[11px] font-black text-[#fffdf9]">
                {getInitials(displayName, displayEmail)}
              </div>
            )}
            <div className="min-w-0">
              <p className="truncate text-xs font-black text-[#13221c]">
                {displayName}
              </p>
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#b84a27]">
                {roleLabel}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#e3dacb] px-3 py-1.5 text-xs font-bold"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            {mobileOpen ? "Close" : "Menu"}
          </button>
        </div>

        {/* Role-Specific Sidebar Rail (No Cross-Desk Switcher) */}
        <aside
          className={`${
            mobileOpen ? "block" : "hidden"
          } h-fit rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-4 lg:col-span-3 lg:block`}
        >
          {/* Friendly Profile Card */}
          <div className="rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/75 p-3.5">
            <div className="flex items-center gap-3">
              {avatarUrl ? (
                <img
                  src={avatarUrl}
                  alt={displayName}
                  className="h-11 w-11 shrink-0 rounded-2xl object-cover border border-[#e3dacb]"
                />
              ) : (
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#13221c] text-sm font-black text-[#fffdf9]">
                  {getInitials(displayName, displayEmail)}
                </div>
              )}

              <div className="min-w-0 flex-1">
                <p className="text-[10px] font-black uppercase tracking-widest text-[#b84a27]">
                  {roleLabel}
                </p>
                <p className="truncate text-sm font-black text-[#13221c]">
                  {displayName}
                </p>
                {displayEmail ? (
                  <p className="truncate text-[11px] text-[#13221c]/65">
                    {displayEmail}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-dashed border-[#e3dacb] pt-2.5 text-[11px]">
              <span className="rounded-full bg-[#13221c] px-2.5 py-0.5 font-bold text-[#fffdf9]">
                {sellerBadge || normalizedRole.toUpperCase()}
              </span>
              <Link
                href={profileHref}
                onClick={() => setMobileOpen(false)}
                className="font-bold text-[#b84a27] hover:underline"
              >
                Profile
              </Link>
            </div>
          </div>

          <p className="mt-4 px-2 text-[10px] font-black uppercase tracking-widest text-[#13221c]/50">
            Navigation
          </p>
          <nav className="mt-2 space-y-1">
            {navItems.map((item) => {
              const active =
                pathname === item.href ||
                (item.matchPrefix && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className={`flex items-center justify-between rounded-2xl px-3.5 py-2.5 text-xs font-bold transition ${
                    active
                      ? "bg-[#13221c] text-[#fffdf9]"
                      : "text-[#13221c]/75 hover:bg-[#f6f2ea] hover:text-[#13221c]"
                  }`}
                >
                  <span>{item.label}</span>
                  {item.badge ? (
                    <span className="rounded-full bg-[#d49b27] px-2 py-0.5 text-[10px] text-[#13221c]">
                      {item.badge}
                    </span>
                  ) : null}
                </Link>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={handleSignOut}
            disabled={signingOut}
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-2xl border border-[#e3dacb] px-3.5 py-2 text-xs font-bold text-[#13221c]/80 transition hover:border-[#b84a27] hover:text-[#b84a27] disabled:opacity-60"
          >
            <LogOut className="h-3.5 w-3.5" />
            {signingOut ? "Signing out..." : "Sign out"}
          </button>
        </aside>

        {/* Main Panel */}
        <section className="space-y-6 lg:col-span-9">
          <div className="rounded-[28px] border border-[#13221c] bg-[#13221c] p-6 text-[#fffdf9] shadow-[8px_8px_0px_#b84a27]">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-[#d49b27]">
                  Bechedaw · {roleLabel}
                </p>
                <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
                  {title}
                </h1>
                {subtitle ? (
                  <p className="mt-1 text-xs text-[#f6f2ea]/75">{subtitle}</p>
                ) : null}
              </div>

              <div className="rounded-2xl border border-white/15 bg-white/5 px-3.5 py-2 text-right">
                <p className="text-[10px] uppercase tracking-wider text-[#f6f2ea]/65">
                  Signed in as
                </p>
                <p className="text-xs font-bold text-[#fffdf9]">{displayName}</p>
              </div>
            </div>
          </div>

          {children}
        </section>
      </div>
    </div>
  );
}