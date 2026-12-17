import { useState } from "react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import BudgetForm from "@/components/budgets/BudgetForm";
import BudgetProgress from "@/components/budgets/BudgetProgress";
import BudgetSummary from "@/components/budgets/BudgetSummary";
import BudgetsTable from "@/components/budgets/BudgetsTable";
import PlannedIncomeDialog from "@/components/budgets/PlannedIncomeDialog";
import DatePicker from "@/components/forms/date-picker";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import useBudgets from "@/hooks/useBudgets";
import {
  createBudget,
  deleteBudget,
  savePlannedIncome,
  updateBudget,
} from "@/services/budgets";
import type {
  BudgetCategory,
  BudgetPayload,
} from "@/types/budget";
import type { TransactionCategory } from "@/types/transaction";
import { getErrorMessage, showErrorToast } from "@/lib/notifications";
import { parseCents } from "@/lib/budget";

function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
}

export default function Budgets() {
  const [month, setMonth] = useState(currentMonth);
  const {
    overview,
    categories,
    plannedIncome,
    loading,
    error,
    refresh,
  } = useBudgets(month);

  const [budgetFormOpen, setBudgetFormOpen] = useState(false);
  const [editingBudget, setEditingBudget] = useState<BudgetCategory | null>(
    null,
  );
  const [incomeDialogOpen, setIncomeDialogOpen] = useState(false);
  const [deletingBudget, setDeletingBudget] = useState<BudgetCategory | null>(
    null,
  );
  const [saving, setSaving] = useState(false);
  const [savingIncome, setSavingIncome] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [actionError, setActionError] = useState("");

  function startCreateBudget(category: BudgetCategory | null = null) {
    setEditingBudget(category);
    setActionError("");
    setBudgetFormOpen(true);
  }

  async function handleBudgetSubmit(payload: BudgetPayload) {
    setSaving(true);
    setActionError("");

    try {
      const result = editingBudget?.biudzeto_id
        ? await updateBudget(editingBudget.biudzeto_id, payload)
        : await createBudget(month, payload);

      setBudgetFormOpen(false);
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

  async function handleDeleteBudget() {
    if (!deletingBudget?.biudzeto_id) return;

    setDeleting(true);
    setActionError("");

    try {
      const result = await deleteBudget(deletingBudget.biudzeto_id);
      setDeletingBudget(null);
      toast.success(result.message);
    } catch (caughtError) {
      setActionError(
        getErrorMessage(caughtError, "Nepavyko pašalinti biudžeto limito."),
      );
      return;
    } finally {
      setDeleting(false);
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

  const formCategories: TransactionCategory[] = [...categories];

  if (
    editingBudget &&
    !formCategories.some(
      (category) => category.id === editingBudget.kategorijos_id,
    )
  ) {
    formCategories.push({
      id: editingBudget.kategorijos_id,
      pavadinimas: editingBudget.pavadinimas,
      tipas: "islaidos",
    });
  }

  const overLimitCategories =
    overview?.categories.filter(
      (category) =>
        category.limitas !== null &&
        parseCents(category.isleista) > parseCents(category.limitas),
    ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Biudžeto planavimas</h1>
          <p className="text-muted-foreground">
            Planuokite ir stebėkite mėnesio išlaidas
          </p>
        </div>

        <div className="flex flex-wrap items-end gap-3">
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
          <Button type="button" onClick={() => startCreateBudget()}>
            Nustatyti biudžetą
          </Button>
        </div>
      </div>

      {actionError && !budgetFormOpen && !incomeDialogOpen && !deletingBudget && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}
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
        <>
          <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(18rem,1fr)]">
            <Card>
              <CardHeader>
                <CardTitle>Kategorijų biudžetas</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <BudgetsTable
                  categories={overview.categories}
                  totalLimit={overview.total_limit}
                  totalSpent={overview.total_spent}
                  totalPreviousMonthSpent={
                    overview.total_previous_month_spent
                  }
                  onEdit={startCreateBudget}
                  onDelete={(category) => {
                    setActionError("");
                    setDeletingBudget(category);
                  }}
                />
                <BudgetSummary
                  plannedIncome={plannedIncome}
                  totalLimit={overview.total_limit}
                  onEditIncome={() => {
                    setActionError("");
                    setIncomeDialogOpen(true);
                  }}
                />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Biudžeto panaudojimas</CardTitle>
                <CardDescription>
                  Rodomos tik kategorijos, kuriose išlaidos viršija limitą.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-5">
                <BudgetProgress
                  title="Bendras biudžetas"
                  spent={overview.total_spent}
                  limit={overview.total_limit}
                />
                {overLimitCategories.length > 0 ? (
                  overLimitCategories.map((category) => (
                    <BudgetProgress
                      key={category.kategorijos_id}
                      title={category.pavadinimas}
                      spent={category.isleista}
                      limit={category.limitas}
                    />
                  ))
                ) : (
                  <p className="text-sm text-muted-foreground">
                    Šį mėnesį kategorijų limitai neviršyti.
                  </p>
                )}
              </CardContent>
            </Card>
          </div>
        </>
      ) : !error ? (
        <p>Kraunami biudžeto duomenys...</p>
      ) : null}

      {budgetFormOpen && (
        <BudgetForm
          key={`${editingBudget?.kategorijos_id ?? "new"}-${editingBudget?.biudzeto_id ?? ""}`}
          initialBudget={editingBudget}
          categories={formCategories}
          saving={saving}
          error={actionError}
          onCancel={() => {
            setBudgetFormOpen(false);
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

      <AlertDialog
        open={deletingBudget !== null}
        onOpenChange={(open) => {
          if (!open && !deleting) {
            setDeletingBudget(null);
            setActionError("");
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Pašalinti biudžeto limitą?</AlertDialogTitle>
            <AlertDialogDescription>
              {deletingBudget
                ? `Bus pašalintas kategorijos „${deletingBudget.pavadinimas}“ šio mėnesio limitas.`
                : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          {actionError && (
            <p role="alert" className="text-sm text-destructive">
              {actionError}
            </p>
          )}
          <AlertDialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => setDeletingBudget(null)}
              disabled={deleting}
            >
              Atšaukti
            </Button>
            <Button
              type="button"
              variant="destructive"
              onClick={() => void handleDeleteBudget()}
              disabled={deleting}
            >
              {deleting ? "Šalinama..." : "Pašalinti"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
