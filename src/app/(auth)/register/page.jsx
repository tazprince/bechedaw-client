"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signUp } from "@/lib/auth-client";
import { apiRequest, clearApiTokenCache, waitForAuthReady } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accountType, setAccountType] = useState("buyer");
  const [businessName, setBusinessName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      clearApiTokenCache();

      const normalizedEmail = email.trim().toLowerCase();
      const normalizedName = name.trim();

      const res = await signUp.email({
        name: normalizedName,
        email: normalizedEmail,
        password,
      });

      if (res?.error) {
        throw new Error(res.error.message || "Registration failed");
      }

      const fallbackUser = res?.data?.user || res?.user || null;
      const authUser = await waitForAuthReady(fallbackUser);

      if (authUser?.id || authUser?.email) {
        await apiRequest("/users/sync", {
          method: "POST",
          auth: false,
          body: {
            authUserId: authUser.id || "",
            email: authUser.email || "",
            name: authUser.name || normalizedName,
            image: authUser.image || "",
            requestedRole: accountType === "seller" ? "seller" : "buyer",
            businessName: accountType === "seller" ? businessName.trim() : "",
          },
        }).catch(() => {});
      }

      await apiRequest("/users/me").catch(() => {});
      router.refresh();

      if (accountType === "seller") {
        router.replace("/dashboard/seller");
      } else {
        router.replace("/dashboard/user");
      }
    } catch (err) {
      setError(err.message || "Could not register");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center bg-[#f6f2ea] px-4 text-[#13221c]">
      <div className="w-full rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-7 shadow-[10px_10px_0px_#13221c]">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
          Bechedaw Onboarding
        </p>

        <h1 className="mt-1 text-2xl font-black tracking-tight">
          Create your account
        </h1>

        <p className="mt-1 text-xs text-[#13221c]/65">
          Register as a buyer or apply as a seller (pending admin approval).
        </p>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
              Full Name
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Rahim Uddin"
              className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
              Password (min 8 chars)
            </label>
            <input
              type="password"
              required
              minLength={8}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
              Account Type
            </label>
            <select
              value={accountType}
              onChange={(e) => setAccountType(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
            >
              <option value="buyer">Buyer (User)</option>
              <option value="seller">Seller (Requires Admin Approval)</option>
            </select>
          </div>

          {accountType === "seller" ? (
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-[#13221c]/70">
                Business / Shop Name
              </label>
              <input
                type="text"
                required
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="Dhaka Tech Hub"
                className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
              />
            </div>
          ) : null}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#13221c] px-4 py-3 text-sm font-bold text-[#fffdf9] transition hover:bg-[#b84a27] disabled:opacity-60"
          >
            {loading ? "Creating account..." : "Register"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#13221c]/70">
          Already have an account?{" "}
          <Link href="/login" className="font-bold text-[#b84a27] underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}