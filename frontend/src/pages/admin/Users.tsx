import { useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from "@/components/ui/table";
import {
  getAdminUsers,
  updateUserStatus,
  type AdminUser,
} from "@/services/adminUsers";
import { getErrorMessage, showErrorToast } from "@/lib/notifications";

export default function Users() {
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [error, setError] = useState("");
  const [loadAttempt, setLoadAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    getAdminUsers()
      .then((data) => {
        if (!cancelled) {
          setUsers(data);
          setError("");
        }
      })
      .catch((caughtError: unknown) => {
        if (!cancelled) {
          setError(getErrorMessage(caughtError, "Nepavyko gauti naudotojų."));
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [loadAttempt]);

  async function toggleStatus(user: AdminUser) {
    const nextStatus = !user.aktyvus;

    setBusyId(user.id);

    try {
      const result = await updateUserStatus(user.id, nextStatus);

      setUsers((current) =>
        current.map((item) =>
          item.id === user.id ? { ...item, aktyvus: nextStatus } : item,
        ),
      );

      toast.success(result.message);
    } catch (caughtError) {
      showErrorToast(
        caughtError,
        "Nepavyko pakeisti paskyros būsenos.",
      );
    } finally {
      setBusyId(null);
    }
  }

  function retryLoading() {
    setError("");
    setLoading(true);
    setLoadAttempt((attempt) => attempt + 1);
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Naudotojų valdymas</h1>
        <p className="text-muted-foreground">
          Peržiūrėkite ir valdykite naudotojų paskyras.
        </p>
      </div>

      {error && (
        <div role="alert" className="space-y-2 text-sm text-destructive">
          <p>{error}</p>
          <Button type="button" variant="outline" size="sm" onClick={retryLoading}>
            Bandyti dar kartą
          </Button>
        </div>
      )}

      {loading ? (
        <p>Kraunami naudotojai...</p>
      ) : (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Vardas</TableHead>
                <TableHead>El. paštas</TableHead>
                <TableHead>Vaidmuo</TableHead>
                <TableHead>Būsena</TableHead>
                <TableHead className="text-right">Veiksmai</TableHead>
              </TableRow>
            </TableHeader>

            <TableBody>
              {users.map((user) => {
                const active = Boolean(Number(user.aktyvus));
                const isAdmin = user.vaidmuo === "administratorius";

                return (
                  <TableRow key={user.id}>
                    <TableCell>{user.vardas}</TableCell>
                    <TableCell>{user.el_pastas}</TableCell>
                    <TableCell>
                      {isAdmin ? "Administratorius" : "Naudotojas"}
                    </TableCell>
                    <TableCell>
                      <Badge variant={active ? "secondary" : "outline"}>
                        {active ? "Aktyvus" : "Užblokuotas"}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {!isAdmin && (
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          disabled={busyId !== null}
                          onClick={() => toggleStatus(user)}
                        >
                          {busyId === user.id
                            ? "Saugoma..."
                            : active
                              ? "Blokuoti"
                              : "Aktyvuoti"}
                        </Button>
                      )}
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
