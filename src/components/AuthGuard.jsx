"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession, authClient } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

export default function AuthGuard({ children, allowedRoles = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const rolesKey = JSON.stringify(allowedRoles);
  const roles = useMemo(() => JSON.parse(rolesKey), [rolesKey]);

  const userKey = session?.user?.id || session?.user?.email || "";
  const hasVerifiedOnce = useRef(false);

  const [roleChecked, setRoleChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (isPending && !hasVerifiedOnce.current) return;

    let active = true;
    if (!hasVerifiedOnce.current) {
      setRoleChecked(false);
    }
    setErrorMsg("");

    (async () => {
      try {
        let hasSession = Boolean(session?.user);
        let sessionUser = session?.user || null;

        if (!hasSession) {
          for (let i = 0; i < 3; i++) {
            const s = await authClient.getSession().catch(() => null);
            const candidate = s?.data?.user || s?.user || null;
            if (candidate?.id || candidate?.email) {
              hasSession = true;
              sessionUser = candidate;
              break;
            }
            await wait(150);
          }
        }

        if (!hasSession) {
          if (!active) return;
          hasVerifiedOnce.current = false;
          setAuthorized(false);
          setRoleChecked(true);
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
          return;
        }

        if (!roles.length) {
          if (!active) return;
          hasVerifiedOnce.current = true;
          setAuthorized(true);
          setRoleChecked(true);
          return;
        }

        let me = null;

        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            me = await apiRequest("/users/me");
            break;
          } catch (err) {
            if (err?.status === 401 && attempt === 0) {
              const u = sessionUser || session?.user;
              if (u?.id || u?.email) {
                await apiRequest("/users/sync", {
                  method: "POST",
                  auth: false,
                  body: {
                    authUserId: u.id || "",
                    email: u.email || "",
                    name: u.name || "",
                    image: u.image || "",
                  },
                }).catch(() => {});
              }
              await wait(250);
              continue;
            }
            if (attempt < 2) {
              await wait(200);
              continue;
            }
            throw err;
          }
        }

        const userDoc = me?.user || me;
        const role = userDoc?.role;

        if (!active) return;

        if (userDoc?.isBanned) {
          setAuthorized(false);
          router.replace("/unauthorized");
          return;
        }

        if (role && roles.includes(role)) {
          hasVerifiedOnce.current = true;
          setAuthorized(true);
        } else {
          setAuthorized(false);
          router.replace("/unauthorized");
        }
      } catch (err) {
        if (!active) return;
        if (!hasVerifiedOnce.current) {
          setAuthorized(false);
        }

        if (err?.status === 403) {
          router.replace("/unauthorized");
        } else if (err?.status === 401) {
          router.replace(`/login?next=${encodeURIComponent(pathname)}`);
        } else if (!hasVerifiedOnce.current) {
          setErrorMsg(err?.message || "Could not verify account role.");
        }
      } finally {
        if (active) setRoleChecked(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [userKey, isPending, roles, pathname, router]);

  if ((isPending && !hasVerifiedOnce.current) || (!roleChecked && !hasVerifiedOnce.current)) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-12">
        <div className="h-36 animate-pulse rounded-[28px] border border-[#e3dacb] bg-[#fffdf9]" />
      </div>
    );
  }

  if (errorMsg && !hasVerifiedOnce.current) {
    return (
      <div className="mx-auto my-12 max-w-md rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6 text-center">
        <p className="text-sm font-bold text-[#b84a27]">{errorMsg}</p>
        <button
          type="button"
          onClick={() => router.replace("/login")}
          className="mt-4 rounded-full bg-[#13221c] px-4 py-2 text-xs font-bold text-[#fffdf9]"
        >
          Back to Login
        </button>
      </div>
    );
  }

  if (!authorized && !hasVerifiedOnce.current) return null;

  return children;
}