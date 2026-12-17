import { Pencil } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { formatCents, parseCents } from "@/lib/budget";

type Props = {
  plannedIncome: string;
  totalLimit: string;
  onEditIncome: () => void;
};

export default function BudgetSummary({
  plannedIncome,
  totalLimit,
  onEditIncome,
}: Props) {
  const unallocated = parseCents(plannedIncome) - parseCents(totalLimit);

  return (
    <div className="flex flex-wrap gap-2 border-t pt-4">
      <Badge
        asChild
        variant="outline"
        className="h-auto min-h-5 cursor-pointer whitespace-normal py-1 hover:bg-muted"
      >
        <button type="button" onClick={onEditIncome}>
          <span>Planuojamos pajamos: {formatCents(parseCents(plannedIncome))}</span>
          <Pencil aria-hidden="true" />
          <span>Keisti</span>
        </button>
      </Badge>
      <Badge variant="secondary" className="h-auto min-h-5 whitespace-normal py-1">
        Paskirstytas biudžetas: {formatCents(parseCents(totalLimit))}
      </Badge>
      <Badge
        variant={unallocated < 0n ? "destructive" : "secondary"}
        className="h-auto min-h-5 whitespace-normal py-1"
        title={
          unallocated < 0n
            ? "Paskirstyta daugiau nei planuojama gauti."
            : undefined
        }
      >
        Nepaskirstytas likutis: {formatCents(unallocated)}
      </Badge>
    </div>
  );
}
