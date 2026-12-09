import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type {
  Transaction,
  TransactionCategory,
  TransactionPayload,
  TransactionType,
} from "@/types/transaction";

type FormValues = TransactionPayload & {
  tipas: TransactionType;
};

type Props = {
  categories: TransactionCategory[];
  initialTransaction: Transaction | null;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (payload: TransactionPayload) => void;
};

function emptyForm(): FormValues {
  return {
    tipas: "islaidos",
    kategorijos_id: 0,
    suma: "",
    data: new Date().toLocaleDateString("en-CA"),
    aprasymas: "",
  };
}

function initialForm(transaction: Transaction | null): FormValues {
  if (!transaction) return emptyForm();

  return {
    tipas: transaction.tipas,
    kategorijos_id: transaction.kategorijos_id,
    suma: transaction.suma,
    data: transaction.data,
    aprasymas: transaction.aprasymas ?? "",
  };
}

export default function TransactionForm({
  categories,
  initialTransaction,
  saving,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const [form, setForm] = useState(() => initialForm(initialTransaction));
  const filteredCategories = categories.filter(
    (category) => category.tipas === form.tipas,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit({
      kategorijos_id: Number(form.kategorijos_id),
      suma: form.suma,
      data: form.data,
      aprasymas: form.aprasymas,
    });
  }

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
            {initialTransaction ? "Redaguoti operaciją" : "Nauja operacija"}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="tipas">Operacijos tipas</Label>
            <select
              id="tipas"
              value={form.tipas}
              onChange={(event) => {
                const tipas = event.target.value as TransactionType;
                setForm((current) => ({
                  ...current,
                  tipas,
                  kategorijos_id: 0,
                }));
              }}
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="islaidos">Išlaidos</option>
              <option value="pajamos">Pajamos</option>
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="kategorija">Kategorija</Label>
            <select
              id="kategorija"
              value={form.kategorijos_id || ""}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  kategorijos_id: Number(event.target.value),
                }))
              }
              required
              className="h-9 w-full rounded-md border bg-background px-3 text-sm"
            >
              <option value="">Pasirinkite kategoriją</option>
              {filteredCategories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.pavadinimas}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2">
            <Label htmlFor="suma">Suma (€)</Label>
            <Input
              id="suma"
              type="number"
              min="0.01"
              max="9999999999.99"
              step="0.01"
              value={form.suma}
              onChange={(event) =>
                setForm((current) => ({ ...current, suma: event.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="data">Data</Label>
            <Input
              id="data"
              type="date"
              value={form.data}
              onChange={(event) =>
                setForm((current) => ({ ...current, data: event.target.value }))
              }
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="aprasymas">Aprašymas</Label>
            <Input
              id="aprasymas"
              maxLength={255}
              value={form.aprasymas}
              onChange={(event) =>
                setForm((current) => ({
                  ...current,
                  aprasymas: event.target.value,
                }))
              }
              placeholder="Operacijos aprašymas"
            />
          </div>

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
