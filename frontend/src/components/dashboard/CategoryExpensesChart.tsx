import { useId } from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  XAxis,
  YAxis,
} from "recharts";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  type ChartConfig,
} from "@/components/ui/chart";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  formatCategoryExpenseMonth,
  formatCategoryExpenseMonthTick,
} from "@/lib/categoryExpenses";
import type { CategoryExpenseMonth } from "@/types/categoryExpenses";

type Props = {
  title: string;
  description: string;
  data: CategoryExpenseMonth[];
  color: string;
};

const currency = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
});

const compactCurrency = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
  notation: "compact",
  maximumFractionDigits: 0,
});

export default function CategoryExpensesChart({
  title,
  description,
  data,
  color,
}: Props) {
  const gradientId = `category-expenses-${useId().replace(/:/g, "")}`;
  const chartConfig: ChartConfig = {
    amount: {
      label: "Išlaidos",
      color,
    },
  };
  const hasExpenses = data.some((month) => month.amount > 0);

  return (
    <Card className="h-full">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="h-75 w-full">
          <AreaChart
            accessibilityLayer
            data={data}
            margin={{ top: 8, right: 12, left: 4, bottom: 4 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor={color} stopOpacity={0.8} />
                <stop offset="95%" stopColor={color} stopOpacity={0.08} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              tickFormatter={formatCategoryExpenseMonthTick}
              tickLine={false}
              axisLine={false}
              tickMargin={8}
              interval={0}
            />
            <YAxis
              width={72}
              domain={[0, "auto"]}
              tickFormatter={(value: number | string) =>
                compactCurrency.format(Number(value))
              }
              tickLine={false}
              axisLine={false}
              tickMargin={8}
            />
            <ChartTooltip
              cursor={false}
              content={
                <ChartTooltipContent
                  indicator="line"
                  labelFormatter={(label) =>
                    formatCategoryExpenseMonth(String(label ?? ""))
                  }
                  formatter={(value) => currency.format(Number(value ?? 0))}
                />
              }
            />
            <Area
              dataKey="amount"
              type="monotone"
              stroke={color}
              strokeWidth={2}
              fill={`url(#${gradientId})`}
              dot={false}
              activeDot={{ r: 4 }}
            />
          </AreaChart>
        </ChartContainer>
        <p className="min-h-5 pt-2 text-center text-sm text-muted-foreground">
          {hasExpenses ? null : "Per pasirinktą 12 mėnesių laikotarpį išlaidų nėra."}
        </p>
      </CardContent>
    </Card>
  );
}
