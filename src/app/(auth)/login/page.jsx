"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { signIn } from "@/lib/auth-client";
import { apiRequest, clearApiTokenCache, waitForAuthReady } from "@/lib/api";

function getDashboardForRole(role) {
  if (role === "admin") return "/dashboard/admin";
  if (role === "seller") return "/dashboard/seller";
  return "/dashboard/user";
}

function isNextAllowedForRole(nextUrl, role) {
  if (!nextUrl || !nextUrl.startsWith("/") || nextUrl.startsWith("//")) {
    return false;
  }
  if (nextUrl.startsWith("/unauthorized") || nextUrl.startsWith("/login")) {
    return false;
  }
  if (nextUrl.startsWith("/dashboard/admin")) {
    return role === "admin";
  }
  if (nextUrl.startsWith("/dashboard/seller")) {
    return role === "seller" || role === "admin";
  }
  if (nextUrl.startsWith("/dashboard/user")) {
    return role !== "admin";
  }
  return true;
}

function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextUrl = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      clearApiTokenCache();

      const res = await signIn.email({
        email: email.trim().toLowerCase(),
        password,
      });

      if (res?.error) {
        throw new Error(res.error.message || "Invalid email or password");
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
            name: authUser.name || "",
            image: authUser.image || "",
          },
        }).catch(() => {});
      }

      let syncedUser = null;
      for (let i = 0; i < 3; i++) {
        try {
          const me = await apiRequest("/users/me");
          syncedUser = me?.user || me || null;
          if (syncedUser?.role) break;
        } catch {
          await new Promise((r) => setTimeout(r, 200));
        }
      }

      const role = syncedUser?.role || "buyer";
      router.refresh();

      if (isNextAllowedForRole(nextUrl, role)) {
        router.replace(nextUrl);
      } else {
        router.replace(getDashboardForRole(role));
      }
    } catch (err) {
      setError(err.message || "Login failed");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="mx-auto flex min-h-screen max-w-md items-center bg-[#f6f2ea] px-4 text-[#13221c]">
      <div className="w-full rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-7 shadow-[10px_10px_0px_#13221c]">
        <p className="text-[11px] font-bold uppercase tracking-widest text-[#b84a27]">
          Bechedaw Access
        </p>

        <h1 className="mt-1 text-2xl font-black tracking-tight">Sign in</h1>

        <p className="mt-1 text-xs text-[#13221c]/65">
          Use your BetterAuth account to enter your desk.
        </p>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
            {error}
          </div>
        ) : null}

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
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
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="mt-1 w-full rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm outline-none focus:border-[#13221c]"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-[#13221c] px-4 py-3 text-sm font-bold text-[#fffdf9] transition hover:bg-[#b84a27] disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-[#13221c]/70">
          Don&apos;t have an account?{" "}
          <Link href="/register" className="font-bold text-[#b84a27] underline">
            Create account
          </Link>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="p-8 text-center text-sm">Loading...</div>}>
      <LoginForm />
    </Suspense>
  );
}