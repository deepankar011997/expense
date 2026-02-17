"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  XAxis,
  YAxis,
} from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import { ExpenseWithCategory } from "@/types";
import { Category } from "@/types";

interface ChartByCategoryProps {
  expenses: ExpenseWithCategory[];
  categories: Category[];
}

export function ChartByCategory({ expenses, categories }: ChartByCategoryProps) {
  const byCategory = new Map<string, { name: string; total: number; color: string }>();

  for (const c of categories) {
    byCategory.set(c.id, { name: c.name, total: 0, color: c.color });
  }
  byCategory.set("_none", { name: "Uncategorized", total: 0, color: "#94a3b8" });

  for (const e of expenses) {
    const cats = e.categories?.length ? e.categories : null;
    if (cats) {
      for (const cat of cats) {
        const entry = byCategory.get(cat.id);
        if (entry) entry.total += e.amount;
        else byCategory.set(cat.id, { name: cat.name, total: e.amount, color: cat.color });
      }
    } else {
      const entry = byCategory.get("_none");
      if (entry) entry.total += e.amount;
      else byCategory.set("_none", { name: "Uncategorized", total: e.amount, color: "#94a3b8" });
    }
  }

  const chartData = Array.from(byCategory.entries())
    .filter(([, v]) => v.total > 0)
    .map(([id, v]) => ({
      id,
      name: v.name,
      total: Math.round(v.total * 100) / 100,
      fill: v.color,
    }));

  const chartConfig: ChartConfig = {};
  chartData.forEach((d) => {
    chartConfig[d.id] = { label: d.name, color: d.fill };
  });
  chartConfig.total = { label: "Amount", color: "var(--chart-1)" };

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>By category</CardTitle>
          <CardDescription>Spending per category</CardDescription>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground text-sm">No data yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>By category</CardTitle>
        <CardDescription>Spending per category</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
          <BarChart
            data={chartData}
            margin={{ left: 12, right: 12 }}
            layout="vertical"
          >
            <CartesianGrid horizontal={false} />
            <XAxis type="number" tickFormatter={(v) => `$${v}`} />
            <YAxis dataKey="name" type="category" width={100} tickLine={false} />
            <ChartTooltip
              content={
                <ChartTooltipContent
                  formatter={(value) =>
                    new Intl.NumberFormat(undefined, {
                      style: "currency",
                      currency: "USD",
                    }).format(Number(value))
                  }
                />
              }
            />
            <Bar dataKey="total" radius={4} fill="var(--color-total)">
              {chartData.map((entry, index) => (
                <Cell key={entry.id} fill={entry.fill} />
              ))}
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
