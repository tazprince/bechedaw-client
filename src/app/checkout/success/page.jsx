"use client";

import { Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { CheckCircle2 } from "lucide-react";
import Navbar from "@/components/Navbar";

function SuccessBody() {
  const params = useSearchParams();
  const orderId = params.get("orderId");

  return (
    <div className="mx-auto max-w-lg px-4 pt-16 text-center">
      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-8 shadow-sm">
        <CheckCircle2 className="mx-auto h-12 w-12 text-[#13221c]" />
        <h1 className="mt-4 text-2xl font-black">Checkout Completed</h1>
        <p className="mt-2 text-sm text-[#13221c]/70">
          Webhook verification updates your payment and order status automatically.
        </p>
        {orderId ? (
          <p className="mt-3 rounded-xl bg-[#f6f2ea] px-3 py-2 font-mono text-xs">
            Order ID: {orderId}
          </p>
        ) : null}
        <div className="mt-6 flex justify-center gap-3">
          <Link
            href="/dashboard/user"
            className="rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold text-[#fffdf9]"
          >
            View My Orders
          </Link>
          <Link
            href="/listings"
            className="rounded-full border border-[#e3dacb] px-5 py-2.5 text-xs font-bold"
          >
            Keep Browsing
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <div className="min-h-screen bg-[#f6f2ea] text-[#13221c]">
      <Navbar />
      <Suspense fallback={<div className="p-10 text-center text-sm">Loading...</div>}>
        <SuccessBody />
      </Suspense>
    </div>
  );
}