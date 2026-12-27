"use client";

import { useEffect, useMemo, useState } from "react";
import { Ban, ShieldCheck, Search } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminUsersContent() {
  const [profile, setProfile] = useState(null);
  const [users, setUsers] = useState([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadUsers() {
    setLoading(true);
    try {
      const [meRes, usersRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/admin/users"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (usersRes.status === "fulfilled") {
        const raw = usersRes.value;
        setUsers(Array.isArray(raw) ? raw : raw?.users || raw?.data || []);
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter(
      (u) =>
        (u.name || "").toLowerCase().includes(q) ||
        (u.email || "").toLowerCase().includes(q)
    );
  }, [users, query]);

  async function handleToggleBan(userId) {
    setBusyId(userId);
    setNotice("");
    try {
      await apiRequest(`/admin/users/${userId}/ban`, { method: "PATCH" });
      setNotice("User ban status updated.");
      await loadUsers();
    } catch (err) {
      setNotice(err?.message || "Could not update ban status.");
    } finally {
      setBusyId("");
    }
  }

  async function handlePromoteSeller(userId) {
    setBusyId(userId);
    setNotice("");
    try {
      await apiRequest(`/admin/users/${userId}/promote-seller`, {
        method: "PATCH",
      });
      setNotice("User promoted to approved seller.");
      await loadUsers();
    } catch (err) {
      setNotice(err?.message || "Could not promote user.");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Users"
      subtitle="Search accounts, ban or unban users, and promote buyers to sellers."
      role="admin"
      userProfile={profile}
      navItems={ADMIN_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-black">Users ({filteredUsers.length})</h2>
          <label className="relative flex w-full max-w-xs items-center">
            <Search className="pointer-events-none absolute left-3.5 h-4 w-4 text-[#13221c]/45" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email..."
              className="w-full rounded-full border border-[#e3dacb] bg-[#f6f2ea]/60 py-2 pl-9 pr-4 text-xs"
            />
          </label>
        </div>

        {loading ? (
          <div className="mt-4 h-36 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : filteredUsers.length ? (
          <div className="mt-4 space-y-2.5">
            {filteredUsers.map((user) => {
              const id = user._id || user.id;
              const isSeller = user.role === "seller";
              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  <div>
                    <p className="text-sm font-black">{user.name || "Unnamed"}</p>
                    <p className="text-[#13221c]/65">
                      {user.email} · Role:{" "}
                      <span className="font-bold uppercase">{user.role || "buyer"}</span> ·
                      Seller Status:{" "}
                      <span className="uppercase">{user.sellerStatus || "none"}</span>
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {user.isBanned ? (
                      <span className="rounded-full bg-red-50 px-2.5 py-1 font-bold text-red-700">
                        BANNED
                      </span>
                    ) : null}

                    {!isSeller && user.role !== "admin" ? (
                      <button
                        type="button"
                        disabled={busyId === id}
                        onClick={() => handlePromoteSeller(id)}
                        className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c] disabled:opacity-50"
                      >
                        <ShieldCheck className="h-3.5 w-3.5" />
                        Promote Seller
                      </button>
                    ) : null}

                    {user.role !== "admin" ? (
                      <button
                        type="button"
                        disabled={busyId === id}
                        onClick={() => handleToggleBan(id)}
                        className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                      >
                        <Ban className="h-3.5 w-3.5" />
                        {user.isBanned ? "Unban" : "Ban"}
                      </button>
                    ) : null}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No matching users.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminUsersPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminUsersContent />
    </AuthGuard>
  );
}