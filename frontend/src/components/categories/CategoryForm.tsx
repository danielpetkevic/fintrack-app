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
import type { Category, CategoryPayload } from "@/types/category";

type Props = {
  initialCategory: Category | null;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onSubmit: (payload: CategoryPayload) => Promise<void>;
};

export default function CategoryForm({
  initialCategory,
  saving,
  error,
  onCancel,
  onSubmit,
}: Props) {
  const [name, setName] = useState(initialCategory?.pavadinimas ?? "");
  const [type, setType] = useState<Category["tipas"]>(
    initialCategory?.tipas ?? "islaidos",
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    await onSubmit({
      pavadinimas: name.trim(),
      tipas: type,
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
            {initialCategory ? "Redaguoti kategoriją" : "Nauja kategorija"}
          </DialogTitle>
          <DialogDescription>
            Įveskite kategorijos pavadinimą ir pasirinkite tipą.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField htmlFor="category-name" label="Pavadinimas">
            <Input
              id="category-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              maxLength={100}
              placeholder="Kategorijos pavadinimas"
              required
              disabled={saving}
            />
          </FormField>

          <FormField htmlFor="category-type" label="Tipas">
            <Select
              value={type}
              onValueChange={(value) => {
                if (value === "pajamos" || value === "islaidos") {
                  setType(value);
                }
              }}
              disabled={saving}
            >
              <SelectTrigger id="category-type" className="w-full">
                <SelectValue placeholder="Pasirinkite tipą" />
              </SelectTrigger>

              <SelectContent position="popper">
                <SelectItem value="pajamos">Pajamos</SelectItem>
                <SelectItem value="islaidos">Išlaidos</SelectItem>
              </SelectContent>
            </Select>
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
