"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, MapPin, Phone, Flame } from "lucide-react";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [subscribed, setSubscribed] = useState(false);

  function handleSubscribe(e) {
    e.preventDefault();
    if (!email.trim()) return;
    setSubscribed(true);
    setEmail("");
  }

  return (
    <footer className="border-t border-[#e3dacb] bg-[#13221c] text-[#fffdf9]">
      <div className="mx-auto grid max-w-6xl gap-10 px-4 py-14 md:grid-cols-12">
        {/* Brand */}
        <div className="space-y-3 md:col-span-4">
          <Link href="/" className="inline-flex items-center gap-2.5">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-[#d49b27] text-[#13221c]">
              <Flame className="h-4 w-4" />
            </span>
            <span className="text-lg font-black tracking-tight">
              bechedaw<span className="text-[#d49b27]">.com</span>
            </span>
          </Link>
          <p className="text-xs leading-relaxed text-[#f6f2ea]/75">
            A trusted community buy &amp; sell marketplace for pre-owned goods
            with verified sellers, moderated listings, and secure payments.
          </p>
          <div className="flex items-center gap-3 pt-1">
            {/* New X Logo */}
            <a
              href="https://x.com"
              target="_blank"
              rel="noreferrer"
              aria-label="Bechedaw on X"
              className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-[#fffdf9] transition hover:border-[#d49b27] hover:text-[#d49b27]"
            >
              <svg
                viewBox="0 0 24 24"
                className="h-4 w-4 fill-current"
                aria-hidden="true"
              >
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
              </svg>
            </a>
          </div>
        </div>

        {/* Quick Links */}
        <div className="space-y-2.5 text-xs md:col-span-2">
          <p className="font-bold uppercase tracking-wider text-[#d49b27]">
            Explore
          </p>
          <ul className="space-y-2 text-[#f6f2ea]/80">
            <li>
              <Link href="/" className="hover:text-white">
                Home
              </Link>
            </li>
            <li>
              <Link href="/listings" className="hover:text-white">
                Browse Listings
              </Link>
            </li>
            <li>
              <Link href="/categories" className="hover:text-white">
                Categories
              </Link>
            </li>
            <li>
              <Link
                href="/dashboard/user/become-seller"
                className="hover:text-white"
              >
                Become a Seller
              </Link>
            </li>
          </ul>
        </div>

        {/* Company & Contact */}
        <div className="space-y-2.5 text-xs md:col-span-3">
          <p className="font-bold uppercase tracking-wider text-[#d49b27]">
            Company &amp; Contact
          </p>
          <ul className="space-y-2 text-[#f6f2ea]/80">
            <li>
              <Link href="/about" className="hover:text-white">
                About Us
              </Link>
            </li>
            <li>
              <Link href="/contact" className="hover:text-white">
                Contact
              </Link>
            </li>
            <li>
              <Link href="/terms" className="hover:text-white">
                Terms &amp; Conditions
              </Link>
            </li>
            <li className="flex items-center gap-2 pt-1">
              <Mail className="h-3.5 w-3.5 text-[#d49b27]" />
              <span>support@bechedaw.com</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="h-3.5 w-3.5 text-[#d49b27]" />
              <span>+880 1700-000000</span>
            </li>
            <li className="flex items-center gap-2">
              <MapPin className="h-3.5 w-3.5 text-[#d49b27]" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>

        {/* Newsletter (UI only) */}
        <div className="space-y-3 text-xs md:col-span-3">
          <p className="font-bold uppercase tracking-wider text-[#d49b27]">
            Newsletter
          </p>
          <p className="text-[#f6f2ea]/75">
            Get alerts on verified drops and seasonal deals.
          </p>
          <form onSubmit={handleSubscribe} className="space-y-2">
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-xs text-white outline-none placeholder:text-white/50 focus:border-[#d49b27]"
            />
            <button
              type="submit"
              className="w-full rounded-xl bg-[#b84a27] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#9c3c1e]"
            >
              {subscribed ? "Subscribed ✓" : "Subscribe"}
            </button>
          </form>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-4 text-[11px] text-[#f6f2ea]/60">
          <p>© {new Date().getFullYear()} Bechedaw.com. All rights reserved.</p>
          <p>Community Buy &amp; Sell Marketplace</p>
        </div>
      </div>
    </footer>
  );
}