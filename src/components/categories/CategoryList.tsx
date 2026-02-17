"use client";

import { useState } from "react";
import { PencilIcon, Trash2Icon } from "lucide-react";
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
import { Category } from "@/types";
import { CategoryFormDialog } from "./CategoryFormDialog";
import { getSupabase } from "@/lib/supabase/client";
import { toast } from "sonner";

interface CategoryListProps {
  categories: Category[];
  onRefresh: () => void;
}

export function CategoryList({ categories, onRefresh }: CategoryListProps) {
  const [editCategory, setEditCategory] = useState<Category | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [deleteCategory, setDeleteCategory] = useState<Category | null>(null);

  function openAdd() {
    setEditCategory(null);
    setFormOpen(true);
  }

  function openEdit(cat: Category) {
    setEditCategory(cat);
    setFormOpen(true);
  }

  async function handleConfirmDelete() {
    if (!deleteCategory) return;
    const supabase = getSupabase();
    if (!supabase) {
      toast.error("Supabase not configured.");
      setDeleteCategory(null);
      return;
    }
    const { error } = await supabase
      .from("categories")
      .delete()
      .eq("id", deleteCategory.id);
    if (error) {
      toast.error("Could not delete category.");
    } else {
      toast.success("Category deleted.");
      onRefresh();
    }
    setDeleteCategory(null);
  }

  return (
    <>
      {categories.length === 0 ? (
        <p className="text-muted-foreground text-sm">
          No categories yet. Add one to get started.
        </p>
      ) : (
        <div className="space-y-2">
          {categories.map((cat) => (
          <div
            key={cat.id}
            className="flex items-center justify-between rounded-lg border border-border bg-card px-4 py-3"
          >
            <div className="flex items-center gap-3">
              <span
                className="size-4 shrink-0 rounded-full"
                style={{ backgroundColor: cat.color }}
              />
              <span className="font-medium text-card-foreground">{cat.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Edit category"
                onClick={() => openEdit(cat)}
              >
                <PencilIcon className="size-4" />
              </Button>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Delete category"
                onClick={() => setDeleteCategory(cat)}
              >
                <Trash2Icon className="size-4 text-destructive" />
              </Button>
            </div>
          </div>
        ))}
        </div>
      )}
      <Button className="mt-4" onClick={openAdd}>
        Add category
      </Button>

      <CategoryFormDialog
        open={formOpen}
        onOpenChange={setFormOpen}
        category={editCategory}
        onSuccess={() => {
          onRefresh();
          setEditCategory(null);
        }}
      />

      <AlertDialog
        open={Boolean(deleteCategory)}
        onOpenChange={(open) => !open && setDeleteCategory(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete category?</AlertDialogTitle>
            <AlertDialogDescription>
              Expenses in this category will become uncategorized.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
