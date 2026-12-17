import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import FormField from "@/components/forms/FormField";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { BudgetCategory, BudgetPayload } from "@/types/budget";
import type { TransactionCategory } from "@/types/transaction";

type Props = {
  initialBudget: BudgetCategory | null;
  categories: TransactionCategory[];
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (payload: BudgetPayload) => Promise<void>;
};

export default function BudgetForm({
  initialBudget,
  categories,
  saving,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const [categoryId, setCategoryId] = useState(
    initialBudget ? String(initialBudget.kategorijos_id) : "",
  );
  const [amount, setAmount] = useState(initialBudget?.limitas ?? "");
  const [formError, setFormError] = useState("");

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!categoryId) {
      setFormError("Pasirinkite išlaidų kategoriją.");
      return;
    }

    setFormError("");
    await onSubmit({
      kategorijos_id: Number(categoryId),
      limitas: amount,
    });
  }

  const hasExistingLimit = initialBudget?.biudzeto_id !== null
    && initialBudget?.biudzeto_id !== undefined;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {hasExistingLimit ? "Redaguoti biudžetą" : "Nustatyti biudžetą"}
          </DialogTitle>
          <DialogDescription>
            Pasirinkite išlaidų kategoriją ir nustatykite mėnesio limitą.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField htmlFor="budget-category" label="Kategorija" error={formError}>
            <Select
              value={categoryId}
              onValueChange={(value) => {
                if (typeof value === "string") {
                  setCategoryId(value);
                  setFormError("");
                }
              }}
              disabled={saving}
            >
              <SelectTrigger id="budget-category" className="w-full">
                <SelectValue placeholder="Pasirinkite kategoriją" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.pavadinimas}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="budget-limit" label="Mėnesio limitas (€)">
            <Input
              id="budget-limit"
              type="number"
              min="0.01"
              max="9999999999.99"
              step="0.01"
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              required
              disabled={saving}
            />
          </FormField>

          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={onCancel}
              disabled={saving}
            >
              Atšaukti
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saugoma..." : "Išsaugoti"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
