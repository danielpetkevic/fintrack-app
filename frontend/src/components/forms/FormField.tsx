import type { ReactNode } from "react";
import { Label } from "@/components/ui/label";

type Props = {
  htmlFor: string;
  label: string;
  error?: string;
  children: ReactNode;
};

export default function FormField({
  htmlFor,
  label,
  error,
  children,
}: Props) {
  return (
    <div className="space-y-2">
      <Label htmlFor={htmlFor}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
