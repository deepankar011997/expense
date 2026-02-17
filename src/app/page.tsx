"use client";

import { useEffect, useState } from "react";
import { PlusIcon } from "lucide-react";
import { getSupabase } from "@/lib/supabase/client";
import { Category } from "@/types";
import { ExpenseWithCategory } from "@/types";
import { Button } from "@/components/ui/button";
import { ExpenseList } from "@/components/expenses/ExpenseList";
import { ExpenseSummaryCards } from "@/components/expenses/ExpenseSummaryCards";
import { AddExpenseDialog } from "@/components/expenses/AddExpenseDialog";
import { CategoryFormDialog } from "@/components/categories/CategoryFormDialog";
import { cn } from "@/lib/utils";

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<ExpenseWithCategory[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [addOpen, setAddOpen] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState<string | null>(null);
  const [addCategoryOpen, setAddCategoryOpen] = useState(false);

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
      supabase.from("categories").select("id, name, color, created_at").order("name"),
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

  const filtered =
    categoryFilter === null
      ? expenses
      : expenses.filter((e) =>
          e.categories?.some((c) => c.id === categoryFilter)
        );

  return (
    <div className="container max-w-2xl space-y-6 px-4 pb-24 pt-8">
      <ExpenseSummaryCards expenses={expenses} />
      <div className="flex flex-wrap gap-2">
        <Button
          variant={categoryFilter === null ? "secondary" : "outline"}
          size="sm"
          onClick={() => setCategoryFilter(null)}
        >
          All
        </Button>
        {categories.map((c) => (
          <Button
            key={c.id}
            variant={categoryFilter === c.id ? "secondary" : "outline"}
            size="sm"
            onClick={() => setCategoryFilter(c.id)}
          >
            <span
              className={cn("mr-1.5 inline-block size-2 rounded-full")}
              style={{ backgroundColor: c.color }}
            />
            {c.name}
          </Button>
        ))}
        <Button
          variant="outline"
          size="sm"
          onClick={() => setAddCategoryOpen(true)}
          aria-label="Add category"
        >
          + Category
        </Button>
      </div>
      <CategoryFormDialog
        open={addCategoryOpen}
        onOpenChange={setAddCategoryOpen}
        onSuccess={fetchData}
      />

      {loading ? (
        <p className="text-muted-foreground text-sm">Loading…</p>
      ) : filtered.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No expenses yet. Tap the + button to add your first expense.
        </p>
      ) : (
        <ExpenseList expenses={filtered} onRefresh={fetchData} />
      )}

      <AddExpenseDialog
        open={addOpen}
        onOpenChange={setAddOpen}
        categories={categories}
        onSuccess={fetchData}
        onCategoryAdded={fetchData}
      />

      <Button
        size="icon"
        className="fixed bottom-6 right-6 size-14 rounded-full shadow-lg"
        onClick={() => setAddOpen(true)}
        aria-label="Add expense"
      >
        <PlusIcon className="size-6" />
      </Button>
    </div>
  );
}
