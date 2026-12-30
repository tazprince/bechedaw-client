"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  LogOut,
  ArrowUpRight,
  Flame,
  Menu,
  X,
  ChevronDown,
  LayoutDashboard,
  Package,
  ShoppingBag,
  UserCog,
} from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";
import { apiRequest, clearApiTokenCache } from "@/lib/api";

function getDashboardRoute(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function getDeskLabel(role) {
  if (role === "admin") return "Admin";
  if (role === "seller") return "Studio";
  return "Desk";
}

function getOrdersRoute(role) {
  if (role === "admin") return "/dashboard/admin/orders";
  if (role === "seller") return "/dashboard/seller/purchases";
  return "/dashboard/user/orders";
}

export default function Navbar({ onOpenAssistant }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();

  const [profile, setProfile] = useState(null);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    let active = true;
    if (!session?.user) {
      setProfile(null);
      return;
    }

    (async () => {
      try {
        const res = await apiRequest("/users/me");
        const doc = res?.user || res || null;
        if (active) setProfile(doc);
      } catch {
        // fallback below
      }
    })();

    return () => {
      active = false;
    };
  }, [session?.user]);

  const effectiveRole = profile?.role || session?.user?.role || "buyer";
  const dashboardHref = getDashboardRoute(effectiveRole);
  const ordersHref = getOrdersRoute(effectiveRole);
  const deskLabel = getDeskLabel(effectiveRole);

  const navItems = [
    { href: "/", label: "Home" },
    { href: "/listings", label: "Bazaar" },
    { href: "/categories", label: "Categories" },
    { href: "/about", label: "About" },
    { href: "/contact", label: "Contact" },
  ];

  const displayName = profile?.name || session?.user?.name || "Account";
  const avatarUrl =
    profile?.profileImage || profile?.image || session?.user?.image || "";
  const initials = displayName
    .split(" ")
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  async function handleLogout() {
    setDropdownOpen(false);
    setMobileOpen(false);
    clearApiTokenCache();
    await signOut().catch(() => {});
    setProfile(null);
    router.replace("/login");
  }

  return (
    <header className="sticky top-4 z-40 px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-[#e3dacb] bg-[#fffdf9]/90 px-3 shadow-[0_12px_35px_-15px_rgba(19,34,28,0.28)] backdrop-blur-md sm:px-5">
        {/* Brand Mark */}
        <Link
          href="/"
          onClick={() => setMobileOpen(false)}
          className="group flex items-center gap-2.5 text-sm font-black tracking-tight text-[#13221c]"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#13221c] text-[#f6f2ea] transition group-hover:bg-[#b84a27]">
            <Flame className="h-4 w-4" />
          </span>
          <span>
            bechedaw<span className="text-[#b84a27]">.</span>
          </span>
        </Link>

        {/* Center Links */}
        <nav className="hidden items-center gap-1 rounded-full bg-[#f6f2ea] p-1 lg:flex">
          {navItems.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                  active
                    ? "bg-[#13221c] text-[#fffdf9]"
                    : "text-[#13221c]/75 hover:text-[#13221c]"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {session?.user ? (
            <div className="relative hidden sm:block">
              <button
                type="button"
                onClick={() => setDropdownOpen((v) => !v)}
                className="inline-flex items-center gap-2 rounded-full border border-[#13221c]/20 bg-[#fffdf9] py-1 pl-1.5 pr-3 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
              >
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={displayName}
                    className="h-6 w-6 rounded-full object-cover"
                  />
                ) : (
                  <span className="flex h-6 w-6 items-center justify-center rounded-full bg-[#13221c] text-[10px] font-black text-[#fffdf9]">
                    {initials || "U"}
                  </span>
                )}
                <span>{deskLabel}</span>
                <ChevronDown className="h-3.5 w-3.5 opacity-70" />
              </button>

              {dropdownOpen ? (
                <div
                  onMouseLeave={() => setDropdownOpen(false)}
                  className="absolute right-0 mt-2 w-56 rounded-2xl border border-[#e3dacb] bg-[#fffdf9] p-1.5 shadow-xl"
                >
                  <div className="border-b border-[#e3dacb] px-3 py-2">
                    <p className="truncate text-xs font-black text-[#13221c]">
                      {displayName}
                    </p>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#b84a27]">
                      {effectiveRole}
                    </p>
                  </div>

                  <Link
                    href={dashboardHref}
                    onClick={() => setDropdownOpen(false)}
                    className="mt-1 flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
                  >
                    <LayoutDashboard className="h-3.5 w-3.5" />
                    Dashboard
                  </Link>

                  {effectiveRole === "seller" ? (
                    <Link
                      href="/dashboard/seller/listings"
                      onClick={() => setDropdownOpen(false)}
                      className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
                    >
                      <Package className="h-3.5 w-3.5" />
                      My Listings
                    </Link>
                  ) : null}

                  <Link
                    href={ordersHref}
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
                  >
                    <ShoppingBag className="h-3.5 w-3.5" />
                    {effectiveRole === "admin" ? "Manage Orders" : "My Orders"}
                  </Link>

                  <Link
                    href={
                      effectiveRole === "admin"
                        ? "/dashboard/admin"
                        : effectiveRole === "seller"
                          ? "/dashboard/seller/profile"
                          : "/dashboard/user/profile"
                    }
                    onClick={() => setDropdownOpen(false)}
                    className="flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
                  >
                    <UserCog className="h-3.5 w-3.5" />
                    Profile Settings
                  </Link>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="mt-1 flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-xs font-bold text-red-700 hover:bg-red-50"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    Logout
                  </button>
                </div>
              ) : null}
            </div>
          ) : (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/register"
                className="rounded-full border border-[#13221c]/20 px-3.5 py-1.5 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
              >
                Register
              </Link>
              <Link
                href="/login"
                className="inline-flex items-center gap-1 rounded-full bg-[#13221c] px-4 py-1.5 text-xs font-bold text-[#fffdf9] transition hover:bg-[#243c32]"
              >
                Enter <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Toggle navigation"
            className="rounded-full border border-[#e3dacb] bg-[#f6f2ea] p-2 text-[#13221c] lg:hidden"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen ? (
        <div className="mx-auto mt-2 max-w-6xl space-y-2 rounded-[24px] border border-[#e3dacb] bg-[#fffdf9] p-4 shadow-xl lg:hidden">
          <div className="grid gap-1">
            {navItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className="rounded-xl px-3 py-2 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea]"
              >
                {item.label}
              </Link>
            ))}
          </div>

          <div className="border-t border-[#e3dacb] pt-2">
            {session?.user ? (
              <div className="flex flex-wrap gap-2">
                <Link
                  href={dashboardHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full bg-[#13221c] px-3.5 py-1.5 text-xs font-bold text-[#fffdf9]"
                >
                  {deskLabel}
                </Link>
                <Link
                  href={ordersHref}
                  onClick={() => setMobileOpen(false)}
                  className="rounded-full border border-[#e3dacb] bg-[#f6f2ea] px-3.5 py-1.5 text-xs font-bold text-[#13221c]"
                >
                  {effectiveRole === "admin" ? "Manage Orders" : "My Orders"}
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-full bg-red-50 px-3.5 py-1.5 text-xs font-bold text-red-700"
                >
                  Logout
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <Link
                  href="/register"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full border border-[#13221c] py-2 text-center text-xs font-bold"
                >
                  Register
                </Link>
                <Link
                  href="/login"
                  onClick={() => setMobileOpen(false)}
                  className="flex-1 rounded-full bg-[#13221c] py-2 text-center text-xs font-bold text-[#fffdf9]"
                >
                  Login
                </Link>
              </div>
            )}
          </div>
        </div>
      ) : null}
    </header>
  );
}