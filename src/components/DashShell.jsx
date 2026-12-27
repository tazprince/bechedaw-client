"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import Navbar from "@/components/Navbar";

export default function DashShell({ title, subtitle, navItems = [], children }) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar />

      <div className="mx-auto grid max-w-6xl gap-6 px-4 pb-20 pt-8 lg:grid-cols-12">
        {/* Sidebar Rail */}
        <aside className="h-fit rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-4 lg:col-span-3">
          <p className="px-2 text-[10px] font-black uppercase tracking-widest text-[#b84a27]">
            Workspace
          </p>
          <nav className="mt-3 space-y-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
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

          {/* Role Switcher */}
          <div className="mt-6 border-t border-dashed border-[#e3dacb] pt-4">
            <p className="px-2 text-[10px] font-black uppercase tracking-widest text-[#13221c]/50">
              Desks
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5 px-2">
              <Link
                href="/dashboard/user"
                className="rounded-full border border-[#e3dacb] px-2.5 py-1 text-[11px] font-semibold hover:border-[#13221c]"
              >
                User
              </Link>
              <Link
                href="/dashboard/seller"
                className="rounded-full border border-[#e3dacb] px-2.5 py-1 text-[11px] font-semibold hover:border-[#13221c]"
              >
                Seller
              </Link>
              <Link
                href="/dashboard/admin"
                className="rounded-full border border-[#e3dacb] px-2.5 py-1 text-[11px] font-semibold hover:border-[#13221c]"
              >
                Admin
              </Link>
            </div>
          </div>
        </aside>

        {/* Main Panel */}
        <section className="space-y-6 lg:col-span-9">
          <div className="rounded-[28px] border border-[#13221c] bg-[#13221c] p-6 text-[#fffdf9] shadow-[8px_8px_0px_#b84a27]">
            <p className="text-[10px] font-bold uppercase tracking-widest text-[#d49b27]">
              Bechedaw Ledger
            </p>
            <h1 className="mt-1 text-2xl font-black tracking-tight sm:text-3xl">
              {title}
            </h1>
            {subtitle ? (
              <p className="mt-1 text-xs text-[#f6f2ea]/75">{subtitle}</p>
            ) : null}
          </div>

          {children}
        </section>
      </div>
    </div>
  );
}