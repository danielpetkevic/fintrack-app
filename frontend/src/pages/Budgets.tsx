import { useState } from "react";
import { toast } from "sonner";
import { Pencil } from "lucide-react";

import BudgetForm from "@/components/budgets/BudgetForm";
import BudgetProgress from "@/components/budgets/BudgetProgress";
import PlannedIncomeDialog from "@/components/budgets/PlannedIncomeDialog";
import DatePicker from "@/components/forms/date-picker";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import useBudgets from "@/hooks/useBudgets";

import {
  createBudget,
  updateBudget,
  savePlannedIncome,
} from "@/services/budgets";

import type { BudgetCategory, BudgetPayload } from "@/types/budget";

import { getErrorMessage, showErrorToast } from "@/lib/notifications";

import { formatCents, parseCents } from "@/lib/budget";
import { getCurrentMonth } from "@/lib/month";

export default function Budgets() {
  const [month, setMonth] = useState(getCurrentMonth);

  const { overview, categories, plannedIncome, loading, error, refresh } =
    useBudgets(month);

  const [editingBudget, setEditingBudget] = useState<BudgetCategory | null>(
    null,
  );

  const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);

  const [saving, setSaving] = useState(false);
  const [savingIncome, setSavingIncome] = useState(false);
  const [actionError, setActionError] = useState("");

  const plannedIncomeCents = parseCents(plannedIncome);
  const totalLimitCents = parseCents(overview?.total_limit ?? "0");
  const remainingCents = plannedIncomeCents - totalLimitCents;

  function startEditBudget(category: BudgetCategory) {
    setEditingBudget(category);
    setActionError("");
  }

  async function handleBudgetSubmit(payload: BudgetPayload) {
    if (!editingBudget) return;

    setSaving(true);
    setActionError("");

    try {
      const result = editingBudget.biudzeto_id
        ? await updateBudget(editingBudget.biudzeto_id, payload)
        : await createBudget(month, payload);

      setEditingBudget(null);
      toast.success(result.message);
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko išsaugoti biudžeto limito."),
      );
      return;
    } finally {
      setSaving(false);
    }

    try {
      await refresh();
    } catch (caughtError) {
      showErrorToast(caughtError, "Nepavyko atnaujinti biudžeto duomenų.");
    }
  }

  async function handlePlannedIncomeSubmit(amount: string) {
    setSavingIncome(true);
    setActionError("");

    try {
      const result = await savePlannedIncome(month, amount);

      setIncomeDialogOpen(false);
      toast.success(result.message);
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko išsaugoti planuojamų pajamų."),
      );
      return;
    } finally {
      setSavingIncome(false);
    }

    try {
      await refresh();
    } catch (caughtError) {
      showErrorToast(caughtError, "Nepavyko atnaujinti biudžeto duomenų.");
    }
  }

  function retryBudgets() {
    void refresh().catch((caughtError: unknown) =>
      showErrorToast(caughtError, "Nepavyko atnaujinti biudžeto duomenų."),
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Biudžeto planavimas</h1>

          <p className="text-muted-foreground">
            Planuokite ir stebėkite mėnesio išlaidas
          </p>
        </div>

        <div className="space-y-2">
          <label htmlFor="budget-month" className="text-sm font-medium">
            Mėnuo
          </label>

          <DatePicker
            id="budget-month"
            value={month}
            onChange={setMonth}
            onlyMonthAndYear
            placeholder="Pasirinkite mėnesį"
            className="w-56"
          />
        </div>
      </div>

      {error && (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>{error}</p>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={retryBudgets}
          >
            Bandyti dar kartą
          </Button>
        </div>
      )}

      {loading ? (
        <p aria-live="polite">Kraunami biudžeto duomenys...</p>
      ) : overview ? (
        <Card>
          <CardHeader>
            <CardTitle>Biudžeto panaudojimas</CardTitle>
          </CardHeader>

          <CardContent className="space-y-8">
            <div className="grid items-center gap-6 lg:grid-cols-[2fr_1fr_1fr_1fr]">
              <BudgetProgress
                title="Bendras biudžetas"
                spent={overview.total_spent}
                limit={overview.total_limit}
              />

              <div className="space-y-1 lg:border-l lg:pl-6">
                <div className="flex items-center gap-2">
                  <p className="text-sm text-muted-foreground">
                    Planuojamos pajamos
                  </p>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon-xs"
                    aria-label="Redaguoti planuojamas pajamas"
                    onClick={() => {
                      setActionError("");
                      setIncomeDialogOpen(true);
                    }}
                  >
                    <Pencil className="size-3" />
                  </Button>
                </div>

                <p className="text-xl font-semibold">
                  {formatCents(plannedIncomeCents)}
                </p>
              </div>

              <div className="space-y-1 lg:border-l lg:pl-6">
                <p className="text-sm text-muted-foreground">
                  Paskirstytas biudžetas
                </p>

                <p className="text-xl font-semibold">
                  {formatCents(totalLimitCents)}
                </p>
              </div>

              <div className="space-y-1 lg:border-l lg:pl-6">
                <p className="text-sm text-muted-foreground">
                  Nepaskirstytas likutis
                </p>

                <p
                  className={`text-xl font-semibold ${
                    remainingCents < 0n ? "text-destructive" : ""
                  }`}
                >
                  {formatCents(remainingCents)}
                </p>
              </div>
            </div>

            <div className="border-t" />

            <div className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,240px),1fr))] gap-x-8 gap-y-8">
              {overview.categories.map((category) => (
                <div key={category.kategorijos_id} className="space-y-3">
                  <div className="flex items-center gap-3">
                    <h3 className="text-sm font-semibold">
                      {category.pavadinimas}
                    </h3>

                    <Button
                      type="button"
                      variant="outline"
                      size="xs"
                      onClick={() => startEditBudget(category)}
                    >
                      {category.biudzeto_id ? (
                        <Pencil className="size-3" />
                      ) : (
                        "Nustatyti limitą"
                      )}
                    </Button>
                  </div>

                  <BudgetProgress
                    title=""
                    spent={category.isleista}
                    limit={category.limitas}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      ) : !error ? (
        <p>Kraunami biudžeto duomenys...</p>
      ) : null}

      {editingBudget && (
        <BudgetForm
          key={`${month}-${editingBudget.kategorijos_id}`}
          initialBudget={editingBudget}
          categories={categories}
          saving={saving}
          error={actionError}
          onCancel={() => {
            setEditingBudget(null);
            setActionError("");
          }}
          onSubmit={handleBudgetSubmit}
        />
      )}

      {incomeDialogOpen && (
        <PlannedIncomeDialog
          initialAmount={plannedIncome}
          saving={savingIncome}
          error={actionError}
          onCancel={() => {
            setIncomeDialogOpen(false);
            setActionError("");
          }}
          onSubmit={handlePlannedIncomeSubmit}
        />
      )}
    </div>
  );
}
