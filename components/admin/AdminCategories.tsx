"use client";

import { useCallback, useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase";
import AdminShell from "@/components/admin/AdminShell";
import { slugifyCategoryName, writeAuditLog } from "@/lib/admin";

/**
 * Category management — Phase 6.
 *
 * The categories table is the live list the public site and filters
 * draw from. Admins can add a category (the slug is generated from
 * the name), rename one (the slug stays stable so existing job
 * links keep working), reorder via sort_order, and delete one.
 * Jobs reference categories by slug, so the database itself refuses
 * to delete a category that jobs still use — that error is shown
 * plainly rather than hidden. Every change writes an audit row.
 */

interface AdminCategoryRow {
  id: number;
  slug: string;
  name: string;
  sort_order: number;
}

export default function AdminCategories() {
  return (
    <AdminShell active="categories" title="Categories">
      {({ user }) => <CategoriesInner adminId={user.id} />}
    </AdminShell>
  );
}

function CategoriesInner({ adminId }: { adminId: string }) {
  const [categories, setCategories] = useState<AdminCategoryRow[] | null>(null);
  const [jobCounts, setJobCounts] = useState<Map<string, number>>(new Map());
  const [newName, setNewName] = useState("");
  const [drafts, setDrafts] = useState<Map<number, { name: string; sort: string }>>(
    new Map(),
  );
  const [busyId, setBusyId] = useState<number | "new" | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    const supabase = getSupabase();
    const { data, error: queryError } = await supabase
      .from("categories")
      .select("id, slug, name, sort_order")
      .order("sort_order", { ascending: true })
      .order("name", { ascending: true });
    if (queryError) {
      setError(queryError.message);
      setCategories([]);
      return;
    }
    const rows = (data ?? []) as AdminCategoryRow[];
    setCategories(rows);
    setDrafts(
      new Map(
        rows.map((r) => [
          r.id,
          { name: r.name, sort: String(r.sort_order) },
        ]),
      ),
    );

    const { data: jobRows } = await supabase
      .from("jobs")
      .select("category_slug");
    const counts = new Map<string, number>();
    for (const j of (jobRows ?? []) as { category_slug: string }[]) {
      counts.set(j.category_slug, (counts.get(j.category_slug) ?? 0) + 1);
    }
    setJobCounts(counts);
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function setDraft(id: number, patch: Partial<{ name: string; sort: string }>) {
    setDrafts((prev) => {
      const next = new Map(prev);
      const current = next.get(id) ?? { name: "", sort: "0" };
      next.set(id, { ...current, ...patch });
      return next;
    });
  }

  async function addCategory(e: React.FormEvent) {
    e.preventDefault();
    const name = newName.trim();
    if (!name) return;
    setBusyId("new");
    setNotice(null);
    setError(null);
    const supabase = getSupabase();
    const slug = slugifyCategoryName(name);
    const maxSort = (categories ?? []).reduce(
      (max, c) => Math.max(max, c.sort_order),
      0,
    );
    const { data, error: insertError } = await supabase
      .from("categories")
      .insert({ name, slug, sort_order: maxSort + 1 })
      .select("id")
      .single();
    if (insertError) {
      setError(
        insertError.message.includes("duplicate")
          ? `A category with the slug “${slug}” already exists — pick a slightly different name.`
          : `Could not add the category: ${insertError.message}`,
      );
      setBusyId(null);
      return;
    }
    await writeAuditLog(adminId, "category.create", "category", String(data.id), {
      name,
      slug,
    });
    setNewName("");
    setNotice(`Category “${name}” added.`);
    setBusyId(null);
    load();
  }

  async function saveCategory(category: AdminCategoryRow) {
    const draft = drafts.get(category.id);
    if (!draft) return;
    const name = draft.name.trim();
    const sort = Number.parseInt(draft.sort, 10);
    if (!name || Number.isNaN(sort)) {
      setError("Each category needs a name and a whole number for its order.");
      return;
    }
    if (name === category.name && sort === category.sort_order) return;
    setBusyId(category.id);
    setNotice(null);
    setError(null);
    const { error: updateError } = await getSupabase()
      .from("categories")
      .update({ name, sort_order: sort })
      .eq("id", category.id);
    if (updateError) {
      setError(`Could not save “${category.name}”: ${updateError.message}`);
      setBusyId(null);
      return;
    }
    await writeAuditLog(adminId, "category.update", "category", String(category.id), {
      slug: category.slug,
      from: { name: category.name, sort_order: category.sort_order },
      to: { name, sort_order: sort },
    });
    setNotice(`“${name}” saved.`);
    setBusyId(null);
    load();
  }

  async function deleteCategory(category: AdminCategoryRow) {
    const used = jobCounts.get(category.slug) ?? 0;
    const confirmed = window.confirm(
      used > 0
        ? `“${category.name}” has ${used} job(s). The database will refuse to delete a category that jobs still use — try anyway?`
        : `Delete the category “${category.name}”? This cannot be undone.`,
    );
    if (!confirmed) return;
    setBusyId(category.id);
    setNotice(null);
    setError(null);
    const { error: deleteError } = await getSupabase()
      .from("categories")
      .delete()
      .eq("id", category.id);
    if (deleteError) {
      setError(
        `Could not delete “${category.name}”: ${deleteError.message} ` +
          "A category that jobs still reference cannot be removed — reassign or close those jobs first, or just rename the category instead.",
      );
      setBusyId(null);
      return;
    }
    await writeAuditLog(adminId, "category.delete", "category", String(category.id), {
      name: category.name,
      slug: category.slug,
    });
    setNotice(`Category “${category.name}” deleted.`);
    setBusyId(null);
    load();
  }

  return (
    <div className="space-y-4">
      {notice ? (
        <p className="rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800 ring-1 ring-emerald-200">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p className="rounded-xl bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-700 ring-1 ring-rose-200">
          {error}
        </p>
      ) : null}

      <form
        onSubmit={addCategory}
        className="flex flex-wrap items-end gap-3 rounded-2xl bg-white p-5 shadow ring-1 ring-violet-100"
      >
        <div className="min-w-[14rem] flex-1">
          <label
            htmlFor="new-category"
            className="text-sm font-semibold text-navy-900"
          >
            New category name
          </label>
          <input
            id="new-category"
            type="text"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="e.g. Driving & Delivery"
            className="input-field mt-1.5"
          />
          {newName.trim() ? (
            <p className="mt-1.5 text-sm text-slate-500">
              Slug:{" "}
              <span className="font-semibold text-slate-700">
                {slugifyCategoryName(newName)}
              </span>
            </p>
          ) : null}
        </div>
        <button
          type="submit"
          disabled={busyId === "new" || !newName.trim()}
          className="rounded-lg bg-violet-600 px-5 py-2.5 font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
        >
          Add category
        </button>
      </form>

      <section className="overflow-hidden rounded-2xl bg-white shadow ring-1 ring-violet-100">
        {categories == null ? (
          <p className="p-6 text-slate-500">Loading categories…</p>
        ) : categories.length === 0 ? (
          <p className="p-6 text-slate-500">
            No categories exist yet. Add the first one above.
          </p>
        ) : (
          <ul className="divide-y divide-slate-100">
            {categories.map((category) => {
              const draft = drafts.get(category.id) ?? {
                name: category.name,
                sort: String(category.sort_order),
              };
              const dirty =
                draft.name.trim() !== category.name ||
                draft.sort !== String(category.sort_order);
              const busy = busyId === category.id;
              return (
                <li
                  key={category.id}
                  className="flex flex-wrap items-center gap-3 p-5"
                >
                  <div className="min-w-[12rem] flex-1">
                    <input
                      type="text"
                      value={draft.name}
                      onChange={(e) =>
                        setDraft(category.id, { name: e.target.value })
                      }
                      aria-label={`Name for ${category.name}`}
                      className="input-field"
                    />
                    <p className="mt-1.5 text-sm text-slate-500">
                      Slug:{" "}
                      <span className="font-semibold text-slate-700">
                        {category.slug}
                      </span>{" "}
                      • {jobCounts.get(category.slug) ?? 0} jobs
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-sm font-semibold text-slate-600">
                    Order
                    <input
                      type="number"
                      value={draft.sort}
                      onChange={(e) =>
                        setDraft(category.id, { sort: e.target.value })
                      }
                      aria-label={`Display order for ${category.name}`}
                      className="w-20 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-slate-800 focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-100"
                    />
                  </label>
                  <button
                    type="button"
                    disabled={busy || !dirty}
                    onClick={() => saveCategory(category)}
                    className="rounded-lg bg-violet-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-violet-700 disabled:opacity-50"
                  >
                    Save
                  </button>
                  <button
                    type="button"
                    disabled={busy}
                    onClick={() => deleteCategory(category)}
                    className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}
