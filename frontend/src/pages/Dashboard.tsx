import { lazy, Suspense, useState } from "react";
import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import useMonthlySummary from "@/hooks/useMonthlySummary";
import useCategoryExpenses from "@/hooks/useCategoryExpenses";
import DatePicker from "@/components/forms/date-picker";
import { Button } from "@/components/ui/button";
import { formatCategoryExpenseMonth } from "@/lib/categoryExpenses";

const CategoryExpensesChart = lazy(
  () => import("@/components/dashboard/CategoryExpensesChart"),
);

const currency = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
});

function currentMonth() {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, "0");

  return `${year}-${month}`;
}

export default function Dashboard() {
  const [month, setMonth] = useState(currentMonth);
  const { summary, loading, error } = useMonthlySummary(month);
  const {
    data: categoryExpenses,
    loading: categoryExpensesLoading,
    error: categoryExpensesError,
    retry: retryCategoryExpenses,
  } = useCategoryExpenses(month);
  const selectedMonthLabel = formatCategoryExpenseMonth(month);

  const cards = [
    {
      title: "Mėnesio pajamos",
      value: summary?.pajamos,
      icon: ArrowUpCircle,
    },
    {
      title: "Mėnesio išlaidos",
      value: summary?.islaidos,
      icon: ArrowDownCircle,
    },
    {
      title: "Mėnesio likutis",
      value: summary?.likutis,
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Finansų apžvalga</h1>
          <p className="text-muted-foreground">
            Pasirinkto mėnesio pajamų ir išlaidų suvestinė
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="month">Pasirinkite mėnesį</Label>
          <DatePicker
            id="month"
            value={month}
            onChange={setMonth}
            onlyMonthAndYear
            placeholder="Pasirinkite mėnesį"
            className="w-56"
          />
        </div>
      </div>

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <Card key={card.title}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">
                  {card.title}
                </CardTitle>
                <Icon className="size-5 text-muted-foreground" />
              </CardHeader>

              <CardContent>
                <p className="text-2xl font-bold">
                  {loading
                    ? "Kraunama..."
                    : error
                      ? "—"
                      : currency.format(card.value ?? 0)}
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {categoryExpensesError ? (
        <div
          role="alert"
          className="flex flex-wrap items-center justify-between gap-3 text-sm text-destructive"
        >
          <p>{categoryExpensesError}</p>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={retryCategoryExpenses}
          >
            Bandyti dar kartą
          </Button>
        </div>
      ) : categoryExpensesLoading || !categoryExpenses ? (
        <p aria-live="polite">Kraunamos 12 mėnesių išlaidų diagramos...</p>
      ) : (
        <Suspense
          fallback={<p aria-live="polite">Kraunamos išlaidų diagramos...</p>}
        >
          <section aria-labelledby="expense-trends-title" className="space-y-4">
            <div>
              <h2 id="expense-trends-title" className="text-xl font-semibold">
                Išlaidų tendencijos
              </h2>
              <p className="text-sm text-muted-foreground">
                12 mėnesių laikotarpis iki {selectedMonthLabel} imtinai
              </p>
            </div>
            <div className="grid items-stretch gap-6 lg:grid-cols-2">
              <CategoryExpensesChart
                title="Kelionių išlaidos"
                description={`Kelionių išlaidų pokytis per 12 mėnesių iki ${selectedMonthLabel} imtinai.`}
                data={categoryExpenses.travel}
                color="var(--chart-1)"
              />
              <CategoryExpensesChart
                title="Investicijų išlaidos"
                description={`Investicijoms skirtų lėšų pokytis per 12 mėnesių iki ${selectedMonthLabel} imtinai.`}
                data={categoryExpenses.investments}
                color="var(--chart-2)"
              />
            </div>
          </section>
        </Suspense>
      )}
    </div>
  );
}
