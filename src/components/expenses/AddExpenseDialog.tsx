"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Category } from "@/types";
import { cn } from "@/lib/utils";
import { getSupabase } from "@/lib/supabase/client";
import { toast } from "sonner";
import { format } from "date-fns";
import { PlusIcon } from "lucide-react";

const COLOR_PALETTE = [
  "#ef4444", "#f97316", "#eab308", "#22c55e", "#14b8a6",
  "#3b82f6", "#8b5cf6", "#ec4899", "#64748b", "#0f172a",
];

interface AddExpenseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  categories: Category[];
  onSuccess: () => void;
  onCategoryAdded?: () => void;
}

export function AddExpenseDialog({
  open,
  onOpenChange,
  categories,
  onSuccess,
  onCategoryAdded,
}: AddExpenseDialogProps) {
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(format(new Date(), "yyyy-MM-dd"));
  const [description, setDescription] = useState("");
  const [categoryIds, setCategoryIds] = useState<string[]>([]);
  const [saving, setSaving] = useState(false);
  const [newCategoryOpen, setNewCategoryOpen] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [newCatColor, setNewCatColor] = useState(COLOR_PALETTE[0]);
  const [addingCategory, setAddingCategory] = useState(false);

  function toggleCategory(id: string) {
    setCategoryIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  }

  useEffect(() => {
    if (open) {
      setAmount("");
      setDate(format(new Date(), "yyyy-MM-dd"));
      setDescription("");
      setCategoryIds([]);
    }
  }, [open]);

  async function handleAddCategory(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      toast.error("Supabase not configured.");
      return;
    }
    const trimmed = newCatName.trim();
    if (!trimmed) return;
    setAddingCategory(true);
    try {
      const { data, error } = await supabase
        .from("categories")
        .insert({ name: trimmed, color: newCatColor })
        .select("id, name, color, created_at")
        .single();
      if (error) throw error;
      toast.success("Category added.");
      setCategoryIds((prev) => [...prev, data.id]);
      setNewCategoryOpen(false);
      setNewCatName("");
      setNewCatColor(COLOR_PALETTE[0]);
      onCategoryAdded?.();
    } catch {
      toast.error("Could not save category.");
    } finally {
      setAddingCategory(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = getSupabase();
    if (!supabase) {
      toast.error("Supabase not configured.");
      return;
    }
    const num = parseFloat(amount);
    if (Number.isNaN(num) || num <= 0) return;

    setSaving(true);
    try {
      const { data: expense, error: expError } = await supabase
        .from("expenses")
        .insert({
          amount: num,
          date,
          description: description.trim() || null,
        })
        .select("id")
        .single();
      if (expError) throw expError;
      if (categoryIds.length > 0 && expense?.id) {
        const { error: linkError } = await supabase
          .from("expense_categories")
          .insert(
            categoryIds.map((category_id) => ({
              expense_id: expense.id,
              category_id,
            }))
          );
        if (linkError) throw linkError;
      }
      toast.success("Expense added.");
      onOpenChange(false);
      onSuccess();
    } catch {
      toast.error("Could not save expense.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add expense</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="exp-amount">Amount</Label>
            <Input
              id="exp-amount"
              type="number"
              step="0.01"
              min="0"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="0.00"
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="exp-date">Date</Label>
            <Input
              id="exp-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="exp-desc">Description (optional)</Label>
            <Textarea
              id="exp-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="What was it for?"
              rows={2}
            />
          </div>
          <div className="space-y-2">
            <Label>Categories (optional)</Label>
            <div className="flex flex-wrap items-center gap-2">
              {categories.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => toggleCategory(c.id)}
                  className={cn(
                    "inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1.5 text-sm transition-colors",
                    categoryIds.includes(c.id)
                      ? "border-primary bg-primary/10 text-primary"
                      : "border-border bg-background hover:bg-muted"
                  )}
                >
                  <span
                    className="size-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: c.color }}
                  />
                  {c.name}
                </button>
              ))}
              <Popover open={newCategoryOpen} onOpenChange={setNewCategoryOpen}>
                <PopoverTrigger asChild>
                  <Button type="button" variant="outline" size="sm">
                    <PlusIcon className="size-4" />
                    New category
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-64" align="end">
                  <form onSubmit={handleAddCategory} className="space-y-3">
                    <Label htmlFor="new-cat-name">Name</Label>
                    <Input
                      id="new-cat-name"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                      placeholder="e.g. Food"
                    />
                    <Label>Color</Label>
                    <div className="flex flex-wrap gap-1.5">
                      {COLOR_PALETTE.map((c) => (
                        <button
                          key={c}
                          type="button"
                          aria-label={`Color ${c}`}
                          className={`size-6 rounded-full border-2 ${
                            newCatColor === c ? "border-foreground" : "border-transparent"
                          }`}
                          style={{ backgroundColor: c }}
                          onClick={() => setNewCatColor(c)}
                        />
                      ))}
                    </div>
                    <Button type="submit" size="sm" disabled={addingCategory}>
                      {addingCategory ? "Adding…" : "Add category"}
                    </Button>
                  </form>
                </PopoverContent>
              </Popover>
            </div>
            {categoryIds.length > 0 && (
              <p className="text-muted-foreground text-xs">
                {categoryIds.length} selected
              </p>
            )}
          </div>
          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving…" : "Add"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
