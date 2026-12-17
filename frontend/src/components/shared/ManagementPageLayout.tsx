import type { ReactNode } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

type Props = {
  title: string;
  description: string;
  actionLabel: string;
  listTitle: string;
  message?: string;
  error?: string;
  actionError?: string;
  onAction: () => void;
  children: ReactNode;
};

export default function ManagementPageLayout({
  title,
  description,
  actionLabel,
  listTitle,
  message,
  error,
  actionError,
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

      {message && (
        <p role="status" className="text-sm text-foreground">
          {message}
        </p>
      )}

      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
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
