"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { Category } from "@/types";
import { ExpenseWithCategory } from "@/types";
import { SummaryCards } from "@/components/analytics/SummaryCards";
import { ChartByCategory } from "@/components/analytics/ChartByCategory";
import { ChartOverTime } from "@/components/analytics/ChartOverTime";
import { RecentExpenses } from "@/components/analytics/RecentExpenses";

export default function AnalyticsPage() {
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchData() {
    const supabase = getSupabase();
    if (!supabase) {
      setExpenses([]);
      setCategories([]);
      setLoading(false);
      return;
    }
    const [expRes, catRes] = await Promise.all([
      supabase
        .from("expenses")
        .select(
          "id, amount, date, description, created_at, expense_categories(categories(id, name, color))"
        )
        .order("date", { ascending: false }),
      supabase
        .from("categories")
        .select("id, name, color, created_at")
        .order("name"),
    ]);

    if (!expRes.error) {
      const rows = (expRes.data ?? []).map((row: Record<string, unknown>) => {
        const ecList = row.expense_categories as Array<{ categories?: Category | null }> | undefined;
        const categories = (ecList ?? [])
          .map((ec) => ec.categories)
          .filter((c): c is Category => c != null);
        return { ...row, categories } as ExpenseWithCategory;
      });
      setExpenses(rows);
    }
    if (!catRes.error) setCategories(catRes.data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="container max-w-4xl px-4 py-8">
        <p className="text-muted-foreground text-sm">Loading…</p>
      </div>
    );
  }

  return (
    <div className="container max-w-4xl space-y-8 px-4 py-8">
      <SummaryCards expenses={expenses} />
      <div className="grid gap-8 lg:grid-cols-2">
        <ChartByCategory expenses={expenses} categories={categories} />
        <ChartOverTime expenses={expenses} />
      </div>
      <RecentExpenses expenses={expenses} />
    </div>
  );
}
