"use client";

import Link from "next/link";
import { format, parseISO } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ExpenseWithCategory } from "@/types";

interface RecentExpensesProps {
  expenses: ExpenseWithCategory[];
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);
}

export function RecentExpenses({ expenses }: RecentExpensesProps) {
  const recent = expenses
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 5);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent expenses</CardTitle>
        <CardDescription>Latest 5 expenses</CardDescription>
      </CardHeader>
      <CardContent className="space-y-2">
        {recent.length === 0 ? (
          <p className="text-muted-foreground text-sm">No expenses yet.</p>
        ) : (
          <ul className="space-y-2">
            {recent.map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between rounded-md border border-border bg-muted/30 px-3 py-2"
              >
                <div>
                  <span className="font-medium text-foreground">
                    {formatCurrency(e.amount)}
                  </span>
                  {e.description && (
                    <p className="text-muted-foreground truncate text-sm">
                      {e.description}
                    </p>
                  )}
                  <span className="text-muted-foreground text-xs">
                    {e.categories?.length
                      ? e.categories.map((c) => c.name).join(", ")
                      : "Uncategorized"}{" "}
                    · {format(parseISO(e.date), "MMM d, yyyy")}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
        <Button variant="link" className="mt-2 p-0" asChild>
          <Link href="/">View all</Link>
        </Button>
      </CardContent>
    </Card>
  );
}
