"use client";

import { createAuthClient } from "better-auth/react";

const authBase =
  process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000";

export const authClient = createAuthClient({
  baseURL: `${authBase.replace(/\/+$/, "")}/api/auth`,
});

export const { useSession, signIn, signUp, signOut } = authClient;