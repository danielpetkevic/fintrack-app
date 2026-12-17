import { toast } from "sonner";

export function getErrorMessage(error: unknown, fallback: string): string {
  return (
    error instanceof Error &&
    !(error instanceof TypeError) &&
    !(error instanceof SyntaxError) &&
    error.message
      ? error.message
      : fallback
  );
}

export function showErrorToast(error: unknown, fallback: string): void {
  toast.error(getErrorMessage(error, fallback));
}
