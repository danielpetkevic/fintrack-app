import { Progress } from "@/components/ui/progress";
import { formatCents, parseCents, percentUsed } from "@/lib/budget";

type Props = {
  title: string;
  spent: string;
  limit: string | null;
};

export default function BudgetProgress({ title, spent, limit }: Props) {
  const percent = limit === null ? null : percentUsed(spent, limit);
  const spentCents = parseCents(spent);
  const limitCents = limit === null ? 0n : parseCents(limit);
  const overLimit = limitCents > 0n && spentCents > limitCents;
  const danger = limitCents > 0n && spentCents >= limitCents;
  const warning = limitCents > 0n && spentCents * 100n >= limitCents * 80n;
  const progressValue = percent === null
    ? 0
    : Number(percent > 100n ? 100n : percent);
  const difference = spentCents - limitCents;

  const progressColor = danger
    ? "[&_[data-slot=progress-indicator]]:bg-destructive"
    : warning
      ? "[&_[data-slot=progress-indicator]]:bg-amber-500"
      : "";

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-3">
        <span className="truncate font-medium">{title}</span>
        <span className={danger ? "shrink-0 text-destructive" : "shrink-0"}>
          {percent === null ? "—" : `${percent}%`}
        </span>
      </div>
      <Progress value={progressValue} className={progressColor} />
      <p className="text-xs text-muted-foreground">
        {formatCents(spentCents)} /{" "}
        {limit === null ? "Limitas nenustatytas" : formatCents(limitCents)}
      </p>
      {overLimit && (
        <p className="text-xs text-destructive">
          Viršytas limitas: {formatCents(difference)}
        </p>
      )}
    </div>
  );
}
