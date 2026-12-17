import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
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
import DatePicker from "@/components/forms/date-picker";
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
  const [dateError, setDateError] = useState("");
  const filteredCategories = categories.filter(
    (category) => category.tipas === form.tipas,
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!form.data) {
      setDateError("Pasirinkite operacijos datą.");
      return;
    }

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
          <FormField htmlFor="tipas" label="Operacijos tipas">
            <Select
              value={form.tipas}
              onValueChange={(value) => {
                if (value !== "pajamos" && value !== "islaidos") return;

                const tipas: TransactionType = value;
                setForm((current) => ({
                  ...current,
                  tipas,
                  kategorijos_id: 0,
                }));
              }}
            >
              <SelectTrigger id="tipas" className="w-full">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="islaidos">Išlaidos</SelectItem>
                <SelectItem value="pajamos">Pajamos</SelectItem>
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="kategorija" label="Kategorija">
            <Select
              value={
                form.kategorijos_id
                  ? String(form.kategorijos_id)
                  : undefined
              }
              onValueChange={(value) => {
                if (typeof value !== "string") return;
                setForm((current) => ({
                  ...current,
                  kategorijos_id: Number(value),
                }));
              }}
              required
            >
              <SelectTrigger id="kategorija" className="w-full">
                <SelectValue placeholder="Pasirinkite kategoriją" />
              </SelectTrigger>
              <SelectContent>
                {filteredCategories.map((category) => (
                  <SelectItem key={category.id} value={String(category.id)}>
                    {category.pavadinimas}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </FormField>

          <FormField htmlFor="suma" label="Suma (€)">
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
          </FormField>

          <FormField
            htmlFor="data"
            label="Data"
            error={dateError}
          >
            <DatePicker
              id="data"
              value={form.data}
              onChange={(value) => {
                setDateError("");
                setForm((current) => ({ ...current, data: value }));
              }}
              required
            />
          </FormField>

          <FormField htmlFor="aprasymas" label="Aprašymas">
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
