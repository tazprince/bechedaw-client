"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles } from "lucide-react";
import BechedawAssistant from "@/components/BechedawAssistant";
import { useSession } from "@/lib/auth-client";

export default function GlobalAssistantLauncher() {
  const [open, setOpen] = useState(false);
  const { data: session, isPending } = useSession();
  const router = useRouter();

  const isAuthenticated = Boolean(session?.user);

  function handleOpen() {
    if (isPending) return;
    if (!isAuthenticated) {
      const currentPath =
        typeof window !== "undefined"
          ? `${window.location.pathname}${window.location.search}`
          : "";
      const nextParam = currentPath
        ? `?next=${encodeURIComponent(currentPath)}`
        : "";
      router.push(`/login${nextParam}`);
      return;
    }
    setOpen(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        disabled={isPending}
        className="fixed bottom-5 right-5 z-40 inline-flex items-center gap-2 rounded-full bg-[#13221c] px-4 py-2.5 text-xs font-black text-[#fffdf9] shadow-lg hover:bg-[#b84a27] disabled:opacity-70"
      >
        <Sparkles className="h-4 w-4 text-[#d49b27]" />
        AI Desk
      </button>

      <BechedawAssistant
        open={open && isAuthenticated}
        onClose={() => setOpen(false)}
      />
    </>
  );
}