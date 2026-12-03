import type { Metadata } from "next";
import AdminCategories from "@/components/admin/AdminCategories";

export const metadata: Metadata = { title: "Categories | Admin" };

/**
 * Category management — Phase 6. Client component behind the
 * admin gate: add, rename, reorder and delete job categories.
 */
export default function AdminCategoriesPage() {
  return <AdminCategories />;
}
