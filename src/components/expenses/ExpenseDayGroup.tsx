"use client";

import { Trash2Icon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ExpenseWithCategory } from "@/types";
import { getSupabase } from "@/lib/supabase/client";
import { toast } from "sonner";
import { useState } from "react";

interface ExpenseDayGroupProps {
  label: string;
  total: number;
  expenses: ExpenseWithCategory[];
  onDelete: () => void;
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export function ExpenseDayGroup({
  label,
  total,
  expenses,
  onDelete,
}: ExpenseDayGroupProps) {
  const [deletingId, setDeletingId] = useState<string | null>(null);

  async function handleConfirmDelete() {
    if (!deletingId) return;
    const supabase = getSupabase();
    if (!supabase) {
      toast.error("Supabase not configured.");
      setDeletingId(null);
      return;
    }
    const { error } = await supabase
      .from("expenses")
      .delete()
      .eq("id", deletingId);
    if (error) {
      toast.error("Could not delete expense.");
    } else {
      toast.success("Expense deleted.");
      onDelete();
    }
    setDeletingId(null);
  }

  return (
    <section className="space-y-2">
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-foreground">{label}</h3>
        <span className="text-muted-foreground text-sm">
          {formatCurrency(total)}
        </span>
      </div>
      <ul className="space-y-1">
        {expenses.map((exp) => (
          <li
            key={exp.id}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-3 py-2"
          >
            <div className="min-w-0 flex-1">
              <span className="font-medium text-card-foreground">
                {formatCurrency(exp.amount)}
              </span>
              {exp.description && (
                <p className="truncate text-muted-foreground text-sm">
                  {exp.description}
                </p>
              )}
              {exp.categories && exp.categories.length > 0 && (
                <div className="mt-0.5 flex flex-wrap gap-1">
                  {exp.categories.map((cat) => (
                    <span
                      key={cat.id}
                      className="inline-block h-2 w-2 rounded-full"
                      style={{ backgroundColor: cat.color }}
                      title={cat.name}
                    />
                  ))}
                </div>
              )}
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label="Delete expense"
              onClick={() => setDeletingId(exp.id)}
            >
              <Trash2Icon className="size-4 text-destructive" />
            </Button>
          </li>
        ))}
      </ul>

      <AlertDialog
        open={Boolean(deletingId)}
        onOpenChange={(open) => !open && setDeletingId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete this expense?</AlertDialogTitle>
            <AlertDialogDescription>
              This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={handleConfirmDelete}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
