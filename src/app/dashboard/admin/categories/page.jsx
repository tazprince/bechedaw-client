"use client";

import { useEffect, useState } from "react";
import { Plus, Pencil, Trash2, Check, X } from "lucide-react";
import AuthGuard from "@/components/AuthGuard";
import DashShell from "@/components/DashShell";
import { useToast } from "@/components/ToastProvider";
import { apiRequest } from "@/lib/api";
import { ADMIN_NAV } from "@/lib/dashboardNav";

function AdminCategoriesContent() {
  const { notify } = useToast();
  const [profile, setProfile] = useState(null);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editName, setEditName] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState("");
  const [notice, setNotice] = useState("");

  async function loadCategories() {
    setLoading(true);
    try {
      const [meRes, catRes] = await Promise.allSettled([
        apiRequest("/users/me"),
        apiRequest("/categories"),
      ]);
      if (meRes.status === "fulfilled") {
        setProfile(meRes.value?.user || meRes.value || null);
      }
      if (catRes.status === "fulfilled") {
        const raw = catRes.value;
        setCategories(
          Array.isArray(raw) ? raw : raw?.categories || raw?.data || []
        );
      }
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setBusyId("create");
    setNotice("");
    try {
      await apiRequest("/categories", {
        method: "POST",
        body: {
          name: name.trim(),
          description: description.trim(),
        },
      });
      setName("");
      setDescription("");
      setNotice("Category created.");
      notify("Category created.", "success");
      await loadCategories();
    } catch (err) {
      const msg = err?.message || "Could not create category.";
      setNotice(msg);
      notify(msg, "error");
    } finally {
      setBusyId("");
    }
  }

  function startEdit(cat) {
    setEditingId(cat._id || cat.id);
    setEditName(cat.name || "");
    setEditDesc(cat.description || "");
  }

  async function handleSaveEdit(id) {
    if (!editName.trim()) return;
    setBusyId(id);
    setNotice("");
    try {
      await apiRequest(`/categories/${id}`, {
        method: "PATCH",
        body: {
          name: editName.trim(),
          description: editDesc.trim(),
        },
      });
      setEditingId("");
      setNotice("Category updated.");
      notify("Category updated.", "success");
      await loadCategories();
    } catch (err) {
      const msg = err?.message || "Could not update category.";
      setNotice(msg);
      notify(msg, "error");
    } finally {
      setBusyId("");
    }
  }

  async function handleSafeDelete(id) {
    setBusyId(id);
    setNotice("");
    try {
      await apiRequest(`/admin/categories/${id}`, { method: "DELETE" });
      setNotice("Category deleted.");
      notify("Category deleted.", "success");
      await loadCategories();
    } catch (err) {
      const msg =
        err?.status === 409
          ? err?.message || "Cannot delete category with existing listings."
          : err?.message || "Could not delete category.";
      setNotice(msg);
      notify(msg, "error");
    } finally {
      setBusyId("");
    }
  }

  return (
    <DashShell
      title="Manage Categories"
      subtitle="Create, rename, and safely delete marketplace categories."
      role="admin"
      userProfile={profile}
      navItems={ADMIN_NAV}
    >
      {notice ? (
        <div className="rounded-2xl border border-[#d49b27] bg-[#fffdf9] px-4 py-3 text-xs font-bold">
          {notice}
        </div>
      ) : null}

      <form
        onSubmit={handleCreate}
        className="flex flex-wrap items-center gap-3 rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6"
      >
        <input
          type="text"
          required
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name..."
          className="min-w-[200px] flex-1 rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />
        <input
          type="text"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Short description (optional)"
          className="min-w-[220px] flex-1 rounded-2xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-4 py-2.5 text-sm"
        />
        <button
          type="submit"
          disabled={busyId === "create"}
          className="inline-flex items-center gap-1.5 rounded-full bg-[#13221c] px-5 py-2.5 text-xs font-bold text-[#fffdf9] hover:bg-[#b84a27] disabled:opacity-50"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </form>

      <div className="rounded-[28px] border border-[#e3dacb] bg-[#fffdf9] p-6">
        <h2 className="text-lg font-black">Categories ({categories.length})</h2>
        {loading ? (
          <div className="mt-4 h-32 animate-pulse rounded-2xl bg-[#f6f2ea]" />
        ) : categories.length ? (
          <div className="mt-4 space-y-2.5">
            {categories.map((cat) => {
              const id = cat._id || cat.id;
              const isEditing = editingId === id;

              return (
                <div
                  key={id}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#e3dacb] px-4 py-3 text-xs"
                >
                  {isEditing ? (
                    <div className="flex flex-1 flex-wrap items-center gap-2">
                      <input
                        type="text"
                        value={editName}
                        onChange={(e) => setEditName(e.target.value)}
                        className="rounded-xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-3 py-1.5 text-xs"
                      />
                      <input
                        type="text"
                        value={editDesc}
                        onChange={(e) => setEditDesc(e.target.value)}
                        className="min-w-[200px] flex-1 rounded-xl border border-[#e3dacb] bg-[#f6f2ea]/60 px-3 py-1.5 text-xs"
                      />
                    </div>
                  ) : (
                    <div>
                      <p className="text-sm font-black">{cat.name}</p>
                      {cat.description ? (
                        <p className="text-[#13221c]/65">{cat.description}</p>
                      ) : null}
                    </div>
                  )}

                  <div className="flex items-center gap-2">
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          disabled={busyId === id}
                          onClick={() => handleSaveEdit(id)}
                          className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-3 py-1.5 font-bold text-white"
                        >
                          <Check className="h-3.5 w-3.5" />
                          Save
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId("")}
                          className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold"
                        >
                          <X className="h-3.5 w-3.5" />
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(cat)}
                          className="inline-flex items-center gap-1 rounded-full border border-[#e3dacb] px-3 py-1.5 font-bold hover:border-[#13221c]"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          disabled={busyId === id}
                          onClick={() => handleSafeDelete(id)}
                          className="inline-flex items-center gap-1 rounded-full border border-red-200 px-3 py-1.5 font-bold text-red-700 hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <p className="mt-4 text-xs text-[#13221c]/65">No categories yet.</p>
        )}
      </div>
    </DashShell>
  );
}

export default function AdminCategoriesPage() {
  return (
    <AuthGuard allowedRoles={["admin"]}>
      <AdminCategoriesContent />
    </AuthGuard>
  );
}