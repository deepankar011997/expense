"use client";

import {
  startOfDay,
  endOfDay,
  startOfWeek,
  endOfWeek,
  startOfMonth,
  endOfMonth,
  isWithinInterval,
  parseISO,
} from "date-fns";
import { Expense } from "@/types";

interface ExpenseSummaryCardsProps {
  expenses: Expense[];
}

function formatCurrency(n: number) {
  return new Intl.NumberFormat(undefined, {
    style: "currency",
    currency: "USD",
  }).format(n);
}

function sumInRange(expenses: Expense[], start: Date, end: Date): number {
  return expenses
    .filter((e) => {
      const d = parseISO(e.date);
      return isWithinInterval(d, { start, end });
    })
    .reduce((s, e) => s + e.amount, 0);
}

export function ExpenseSummaryCards({ expenses }: ExpenseSummaryCardsProps) {
  const now = new Date();
  const todayTotal = sumInRange(expenses, startOfDay(now), endOfDay(now));
  const weekTotal = sumInRange(expenses, startOfWeek(now), endOfWeek(now));
  const monthTotal = sumInRange(expenses, startOfMonth(now), endOfMonth(now));

  return (
    <div className="grid grid-cols-3 gap-2">
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">Today</p>
        <p className="font-semibold text-card-foreground text-sm tabular-nums">
          {formatCurrency(todayTotal)}
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">This week</p>
        <p className="font-semibold text-card-foreground text-sm tabular-nums">
          {formatCurrency(weekTotal)}
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card px-3 py-2 text-center">
        <p className="text-muted-foreground text-xs">This month</p>
        <p className="font-semibold text-card-foreground text-sm tabular-nums">
          {formatCurrency(monthTotal)}
        </p>
      </div>
    </div>
  );
}
