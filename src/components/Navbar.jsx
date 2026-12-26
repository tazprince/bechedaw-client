"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ShoppingBag, Sparkles, LogOut, LayoutDashboard, Store } from "lucide-react";
import { useSession, signOut } from "@/lib/auth-client";

export default function Navbar({ onOpenAssistant }) {
  const router = useRouter();
  const { data: session } = useSession();

  async function handleLogout() {
    await signOut();
    router.replace("/login");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 text-lg font-extrabold tracking-tight text-slate-900">
            <Store className="h-5 w-5 text-emerald-600" />
            <span>Bechedaw<span className="text-emerald-600">.com</span></span>
          </Link>

          <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 md:flex">
            <Link href="/listings" className="hover:text-slate-900">Browse</Link>
            <Link href="/categories" className="hover:text-slate-900">Categories</Link>
            <Link href="/dashboard/user" className="hover:text-slate-900">Dashboard</Link>
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          {onOpenAssistant ? (
            <button
              type="button"
              onClick={onOpenAssistant}
              className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              <Sparkles className="h-3.5 w-3.5" />
              AI Assistant
            </button>
          ) : null}

          {session?.user ? (
            <>
              <Link
                href="/dashboard/user"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <LayoutDashboard className="h-3.5 w-3.5" />
                Account
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                title="Sign out"
              >
                <LogOut className="h-3.5 w-3.5" />
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
              >
                Login
              </Link>
              <Link
                href="/register"
                className="inline-flex items-center gap-1.5 rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-800"
              >
                <ShoppingBag className="h-3.5 w-3.5" />
                Join
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}