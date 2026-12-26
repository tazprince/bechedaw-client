"use client";

import { useEffect, useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { apiRequest } from "@/lib/api";

export default function AuthGuard({ children, allowedRoles = [] }) {
  const router = useRouter();
  const pathname = usePathname();
  const { data: session, isPending } = useSession();

  const [roleChecked, setRoleChecked] = useState(false);
  const [authorized, setAuthorized] = useState(false);

  useEffect(() => {
    if (isPending) return;

    if (!session?.user) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }

    if (!allowedRoles.length) {
      setAuthorized(true);
      setRoleChecked(true);
      return;
    }

    let active = true;
    (async () => {
      try {
        const me = await apiRequest("/api/users/me");
        const role = me?.user?.role || me?.role;
        if (!active) return;

        if (allowedRoles.includes(role)) {
          setAuthorized(true);
        } else {
          router.replace("/unauthorized");
        }
      } catch {
        if (active) router.replace("/login");
      } finally {
        if (active) setRoleChecked(true);
      }
    })();

    return () => {
      active = false;
    };
  }, [session, isPending, allowedRoles, pathname, router]);

  if (isPending || !roleChecked) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-sm text-slate-600">
        Checking session...
      </div>
    );
  }

  if (!authorized) return null;

  return children;
}