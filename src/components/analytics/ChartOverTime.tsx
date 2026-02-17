"use client";

import { useMemo, useState } from "react";
import {
  format,
  startOfDay,
  startOfWeek,
  startOfMonth,
  parseISO,
} from "date-fns";
import {
  Area,
  AreaChart,
  CartesianGrid,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Expense } from "@/types";

type Period = "daily" | "weekly" | "monthly";

interface ChartOverTimeProps {
  expenses: Expense[];
}

function bucketExpenses(
  expenses: Expense[],
  period: Period
): { label: string; date: string; total: number }[] {
  const buckets = new Map<string, number>();

  const getKey = (d: Date) => {
    if (period === "daily") return format(startOfDay(d), "yyyy-MM-dd");
    if (period === "weekly") return format(startOfWeek(d), "yyyy-MM-dd");
    return format(startOfMonth(d), "yyyy-MM-dd");
  };

  for (const e of expenses) {
    const d = parseISO(e.date);
    const key = getKey(d);
    buckets.set(key, (buckets.get(key) ?? 0) + e.amount);
  }

  const entries = Array.from(buckets.entries())
    .map(([date, total]) => ({ date, label: date, total }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const formatLabel = (dateStr: string) => {
    const d = parseISO(dateStr);
    if (period === "daily") return format(d, "MMM d");
    if (period === "weekly") return `Week of ${format(d, "MMM d")}`;
    return format(d, "MMM yyyy");
  };

  return entries.map((e) => ({
    ...e,
    label: formatLabel(e.date),
  }));
}

export function ChartOverTime({ expenses }: ChartOverTimeProps) {
  const [period, setPeriod] = useState<Period>("weekly");

  const chartData = useMemo(
    () => bucketExpenses(expenses, period),
    [expenses, period]
  );

  const chartConfig: ChartConfig = {
    total: {
      label: "Total",
      color: "var(--chart-1)",
    },
  };

  if (chartData.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Over time</CardTitle>
          <CardDescription>Spending over time</CardDescription>
        </CardHeader>
        <CardContent>
          <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
            <TabsList>
              <TabsTrigger value="daily">Daily</TabsTrigger>
              <TabsTrigger value="weekly">Weekly</TabsTrigger>
              <TabsTrigger value="monthly">Monthly</TabsTrigger>
            </TabsList>
          </Tabs>
          <p className="text-muted-foreground mt-4 text-sm">No data yet.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Over time</CardTitle>
        <CardDescription>Spending over time</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs value={period} onValueChange={(v) => setPeriod(v as Period)}>
          <TabsList className="mb-4">
            <TabsTrigger value="daily">Daily</TabsTrigger>
            <TabsTrigger value="weekly">Weekly</TabsTrigger>
            <TabsTrigger value="monthly">Monthly</TabsTrigger>
          </TabsList>
          <ChartContainer config={chartConfig} className="min-h-[200px] w-full">
            <AreaChart
              data={chartData}
              margin={{ left: 12, right: 12 }}
            >
              <CartesianGrid vertical={false} />
              <XAxis
                dataKey="date"
                tickLine={false}
                axisLine={false}
                tickMargin={8}
                tickFormatter={(value) => {
                  const idx = chartData.findIndex((d) => d.date === value);
                  return chartData[idx]?.label ?? value;
                }}
              />
              <YAxis
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `$${v}`}
              />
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
              <Area
                dataKey="total"
                type="monotone"
                fill="var(--color-total)"
                fillOpacity={0.4}
                stroke="var(--color-total)"
              />
            </AreaChart>
          </ChartContainer>
        </Tabs>
      </CardContent>
    </Card>
  );
}
