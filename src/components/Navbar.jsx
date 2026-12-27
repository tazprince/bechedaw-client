"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Sparkles, LogOut, ArrowUpRight, Flame } from "lucide-react";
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

export default function Navbar({ onOpenAssistant }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session } = useSession();
  const [role, setRole] = useState(null);

  useEffect(() => {
    let active = true;
    if (!session?.user) {
      setRole(null);
      return;
    }

    (async () => {
      try {
        const res = await apiRequest("/users/me");
        const doc = res?.user || res || null;
        if (active && doc?.role) {
          setRole(doc.role);
        }
      } catch {
        // fallback below
      }
    })();

    return () => {
      active = false;
    };
  }, [session?.user]);

  const effectiveRole = role || session?.user?.role || "buyer";
  const dashboardHref = getDashboardRoute(effectiveRole);
  const deskLabel = getDeskLabel(effectiveRole);

  const navItems = [
    { href: "/listings", label: "Bazaar" },
    { href: "/categories", label: "Categories" },
    { href: dashboardHref, label: "Desk" },
  ];

  async function handleLogout() {
    clearApiTokenCache();
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-4 z-40 px-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between rounded-full border border-[#e3dacb] bg-[#fffdf9]/90 px-3 shadow-[0_12px_35px_-15px_rgba(19,34,28,0.28)] backdrop-blur-md sm:px-5">
        {/* Brand Mark */}
        <Link
          href="/"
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
        <nav className="hidden items-center gap-1 rounded-full bg-[#f6f2ea] p-1 md:flex">
          {navItems.map((item) => {
            const active = pathname?.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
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
          {onOpenAssistant ? (
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#b84a27] px-3.5 py-1.5 text-xs font-bold text-[#fffdf9] shadow-sm transition hover:bg-[#9c3c1e]"
            >
              <Sparkles className="h-3.5 w-3.5" />
              <span>AI Desk</span>
            </button>
          ) : null}

          {session?.user ? (
            <>
              <Link
                href={dashboardHref}
                className="hidden items-center gap-1 rounded-full border border-[#13221c]/20 px-3 py-1.5 text-xs font-bold text-[#13221c] hover:bg-[#f6f2ea] sm:inline-flex"
              >
                {deskLabel} <ArrowUpRight className="h-3.5 w-3.5" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-[#e3dacb] p-1.5 text-[#13221c]/70 hover:bg-[#f6f2ea] hover:text-[#13221c]"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1 rounded-full bg-[#13221c] px-4 py-1.5 text-xs font-bold text-[#fffdf9] transition hover:bg-[#243c32]"
            >
              Enter <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}