"use client";

import { useEffect, useState } from "react";
import { getSupabase } from "@/lib/supabase/client";
import { Category } from "@/types";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { CategoryList } from "@/components/categories/CategoryList";

export default function CategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);

  async function fetchCategories() {
    const supabase = getSupabase();
    if (!supabase) {
      setCategories([]);
      setLoading(false);
      return;
    }
    const { data, error } = await supabase
      .from("categories")
      .select("*")
      .order("name");
    if (!error) setCategories(data ?? []);
    setLoading(false);
  }

  useEffect(() => {
    fetchCategories();
  }, []);

  return (
    <div className="container max-w-2xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle>Categories</CardTitle>
          <CardDescription>
            Manage categories for your expenses. Each category has a name and
            color.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {loading ? (
            <p className="text-muted-foreground text-sm">Loading…</p>
          ) : (
            <CategoryList categories={categories} onRefresh={fetchCategories} />
          )}
        </CardContent>
      </Card>
    </div>
  );
}
