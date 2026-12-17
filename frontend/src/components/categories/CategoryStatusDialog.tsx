import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogCancel,
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

import type { Category } from "@/types/category";

type Props = {
  category: Category | null;
  saving: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function CategoryStatusDialog({
  category,
  saving,
  error,
  onCancel,
  onConfirm,
}: Props) {
  const active = Boolean(Number(category?.aktyvi));

  return (
    <AlertDialog
      open={category !== null}
      onOpenChange={(open) => {
        if (!open && !saving) onCancel();
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {active ? "Išjungti kategoriją?" : "Aktyvuoti kategoriją?"}
          </AlertDialogTitle>

          <AlertDialogDescription>
            {active
              ? `Kategorija „${category?.pavadinimas}“ nebebus siūloma kuriant naujas operacijas.`
              : `Kategorija „${category?.pavadinimas}“ vėl bus prieinama naudotojams.`}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <AlertDialogFooter>
          <AlertDialogCancel disabled={saving} onClick={onCancel}>
            Atšaukti
          </AlertDialogCancel>

          <AlertDialogAction
            disabled={saving}
            onClick={(event) => {
              event.preventDefault();
              onConfirm();
            }}
          >
            {saving ? "Saugoma..." : active ? "Išjungti" : "Aktyvuoti"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
