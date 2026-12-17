import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  title: string;
  description: string;
  actionLabel: string;
  listTitle: string;
  error?: string;
  actionError?: string;
  onRetry?: () => void;
  onAction: () => void;
  children: ReactNode;
};

export default function ManagementPageLayout({
  title,
  description,
  actionLabel,
  listTitle,
  error,
  actionError,
  onRetry,
  onAction,
  children,
}: Props) {
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <p className="text-muted-foreground">{description}</p>
        </div>

        <Button type="button" onClick={onAction}>
          <Plus className="size-4" />
          {actionLabel}
        </Button>
      </div>

      {error && (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>{error}</p>
          {onRetry && (
            <Button type="button" variant="outline" size="sm" onClick={onRetry}>
              Bandyti dar kartą
            </Button>
          )}
        </div>
      )}

      {actionError && (
        <p role="alert" className="text-sm text-destructive">
          {actionError}
        </p>
      )}

      <Card>
        <CardHeader>
          <CardTitle>{listTitle}</CardTitle>
        </CardHeader>
        <CardContent>{children}</CardContent>
      </Card>
    </div>
  );
}
