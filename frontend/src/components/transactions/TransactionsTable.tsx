import { Pencil, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Transaction } from "@/types/transaction";

type Props = {
  transactions: Transaction[];
  onEdit: (transaction: Transaction) => void;
  onDelete: (transaction: Transaction) => void;
};

const currency = new Intl.NumberFormat("lt-LT", {
  style: "currency",
  currency: "EUR",
});

export default function TransactionsTable({
  transactions,
  onEdit,
  onDelete,
}: Props) {
  if (transactions.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Operacijų dar nėra.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Data</TableHead>
            <TableHead>Aprašymas</TableHead>
            <TableHead>Kategorija</TableHead>
            <TableHead>Tipas</TableHead>
            <TableHead className="text-right">Suma</TableHead>
            <TableHead className="text-right">Veiksmai</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {transactions.map((transaction) => (
            <TableRow key={transaction.id}>
              <TableCell>{transaction.data}</TableCell>
              <TableCell>{transaction.aprasymas || "—"}</TableCell>
              <TableCell>{transaction.kategorija}</TableCell>
              <TableCell>
                {transaction.tipas === "pajamos" ? "Pajamos" : "Išlaidos"}
              </TableCell>
              <TableCell className="text-right font-medium">
                {transaction.tipas === "pajamos" ? "+" : "−"}
                {currency.format(Number(transaction.suma))}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Redaguoti operaciją"
                    onClick={() => onEdit(transaction)}
                  >
                    <Pencil className="size-4" />
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Ištrinti operaciją"
                    onClick={() => onDelete(transaction)}
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
