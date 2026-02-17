"use client";

import { format, isToday, isYesterday, parseISO } from "date-fns";
import { ExpenseWithCategory } from "@/types";
import { ExpenseDayGroup } from "./ExpenseDayGroup";

interface ExpenseListProps {
  expenses: ExpenseWithCategory[];
  onRefresh: () => void;
}

function getDayLabel(dateStr: string): string {
  const d = parseISO(dateStr);
  if (isToday(d)) return "Today";
  if (isYesterday(d)) return "Yesterday";
  return format(d, "EEE, MMM d");
}

export function ExpenseList({ expenses, onRefresh }: ExpenseListProps) {
  const byDay = new Map<string, ExpenseWithCategory[]>();

  for (const exp of expenses) {
    const key = exp.date;
    if (!byDay.has(key)) byDay.set(key, []);
    byDay.get(key)!.push(exp);
  }

  const sortedDays = Array.from(byDay.keys()).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="space-y-6">
      {sortedDays.map((dateKey) => {
        const items = byDay.get(dateKey)!;
        const total = items.reduce((s, e) => s + e.amount, 0);
        return (
          <ExpenseDayGroup
            key={dateKey}
            label={getDayLabel(dateKey)}
            total={total}
            expenses={items}
            onDelete={onRefresh}
          />
        );
      })}
    </div>
  );
}
