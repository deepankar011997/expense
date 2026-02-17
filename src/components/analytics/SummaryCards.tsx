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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Expense } from "@/types";

interface SummaryCardsProps {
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

export function SummaryCards({ expenses }: SummaryCardsProps) {
  const now = new Date();
  const todayStart = startOfDay(now);
  const todayEnd = endOfDay(now);
  const weekStart = startOfWeek(now);
  const weekEnd = endOfWeek(now);
  const monthStart = startOfMonth(now);
  const monthEnd = endOfMonth(now);

  const todayTotal = sumInRange(expenses, todayStart, todayEnd);
  const weekTotal = sumInRange(expenses, weekStart, weekEnd);
  const monthTotal = sumInRange(expenses, monthStart, monthEnd);

  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>Today</CardDescription>
          <CardTitle className="text-2xl">{formatCurrency(todayTotal)}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>This week</CardDescription>
          <CardTitle className="text-2xl">{formatCurrency(weekTotal)}</CardTitle>
        </CardHeader>
      </Card>
      <Card>
        <CardHeader className="pb-2">
          <CardDescription>This month</CardDescription>
          <CardTitle className="text-2xl">{formatCurrency(monthTotal)}</CardTitle>
        </CardHeader>
      </Card>
    </div>
  );
}
