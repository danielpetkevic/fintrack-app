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

type Props = {
  initialAmount: string;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (amount: string) => Promise<void>;
};

export default function PlannedIncomeDialog({
  initialAmount,
  saving,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const [amount, setAmount] = useState(initialAmount);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void onSubmit(amount);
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
          <DialogTitle>Planuojamos pajamos</DialogTitle>
          <DialogDescription>
            Įveskite pasirinkto mėnesio planuojamas pajamas.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField htmlFor="planned-income" label="Planuojamos pajamos (€)">
            <Input
              id="planned-income"
              type="number"
              min="0"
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
