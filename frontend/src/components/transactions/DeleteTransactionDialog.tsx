import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { Transaction } from "@/types/transaction";

type Props = {
  transaction: Transaction | null;
  deleting: boolean;
  error: string;
  onCancel: () => void;
  onConfirm: () => void;
};

export default function DeleteTransactionDialog({
  transaction,
  deleting,
  error,
  onCancel,
  onConfirm,
}: Props) {
  if (!transaction) return null;

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !deleting) onCancel();
      }}
    >
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Ištrinti operaciją?</DialogTitle>
          <DialogDescription>
            Ar tikrai norite ištrinti operaciją „{transaction.kategorija}“? Šio
            veiksmo atšaukti negalėsite.
          </DialogDescription>
        </DialogHeader>

        {error && (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onCancel}
            disabled={deleting}
          >
            Atšaukti
          </Button>
          <Button
            type="button"
            variant="destructive"
            onClick={onConfirm}
            disabled={deleting}
          >
            {deleting ? "Trinama..." : "Ištrinti"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
