import { Pencil, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  formatCents,
  parseCents,
  percentUsed,
} from "@/lib/budget";
import type { BudgetCategory } from "@/types/budget";

type Props = {
  categories: BudgetCategory[];
  totalLimit: string;
  totalSpent: string;
  totalPreviousMonthSpent: string;
  onEdit: (category: BudgetCategory) => void;
  onDelete: (category: BudgetCategory) => void;
};

export default function BudgetsTable({
  categories,
  totalLimit,
  totalSpent,
  totalPreviousMonthSpent,
  onEdit,
  onDelete,
}: Props) {
  if (categories.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Išlaidų kategorijų dar nėra. Sukurkite kategorijas, kad galėtumėte
        planuoti biudžetą.
      </p>
    );
  }

  const totalRemaining = parseCents(totalLimit) - parseCents(totalSpent);
  const totalPercent = percentUsed(totalSpent, totalLimit);

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Kategorija</TableHead>
          <TableHead className="text-right">Praėjęs mėnuo</TableHead>
          <TableHead className="text-right">Limitas</TableHead>
          <TableHead className="text-right">Išleista</TableHead>
          <TableHead className="text-right">Likutis</TableHead>
          <TableHead className="text-right">Panaudota</TableHead>
          <TableHead className="text-right">Veiksmai</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {categories.map((category) => {
          const remaining = category.limitas === null
            ? null
            : parseCents(category.limitas) - parseCents(category.isleista);
          const percent = category.limitas === null
            ? null
            : percentUsed(category.isleista, category.limitas);

          return (
            <TableRow key={category.kategorijos_id}>
              <TableCell className="font-medium">
                {category.pavadinimas}
                {!category.aktyvi && (
                  <span className="ml-1 text-xs text-muted-foreground">
                    (neaktyvi)
                  </span>
                )}
              </TableCell>
              <TableCell className="text-right">
                {formatCents(parseCents(category.praeita_menesi_isleista))}
              </TableCell>
              <TableCell className="text-right">
                {category.limitas === null
                  ? "Nenustatyta"
                  : formatCents(parseCents(category.limitas))}
              </TableCell>
              <TableCell className="text-right">
                {formatCents(parseCents(category.isleista))}
              </TableCell>
              <TableCell
                className={`text-right ${remaining !== null && remaining < 0n ? "text-destructive" : ""}`}
              >
                {remaining === null ? "—" : formatCents(remaining)}
              </TableCell>
              <TableCell className="text-right">
                {percent === null ? "—" : `${percent}%`}
              </TableCell>
              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={
                      category.biudzeto_id === null
                        ? `Nustatyti ${category.pavadinimas} limitą`
                        : `Redaguoti ${category.pavadinimas} limitą`
                    }
                    onClick={() => onEdit(category)}
                  >
                    {category.biudzeto_id === null ? (
                      <Plus className="size-4" />
                    ) : (
                      <Pencil className="size-4" />
                    )}
                  </Button>
                  {category.biudzeto_id !== null && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Pašalinti ${category.pavadinimas} limitą`}
                      onClick={() => onDelete(category)}
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  )}
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>

      <tfoot>
        <TableRow className="font-semibold">
          <TableCell>Iš viso</TableCell>
          <TableCell className="text-right">
            {formatCents(parseCents(totalPreviousMonthSpent))}
          </TableCell>
          <TableCell className="text-right">
            {formatCents(parseCents(totalLimit))}
          </TableCell>
          <TableCell className="text-right">
            {formatCents(parseCents(totalSpent))}
          </TableCell>
          <TableCell
            className={`text-right ${totalRemaining < 0n ? "text-destructive" : ""}`}
          >
            {formatCents(totalRemaining)}
          </TableCell>
          <TableCell className="text-right">
            {totalPercent === null ? "—" : `${totalPercent}%`}
          </TableCell>
          <TableCell />
        </TableRow>
      </tfoot>
    </Table>
  );
}
