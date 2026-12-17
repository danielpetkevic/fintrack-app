import { useState, type FormEvent } from "react";
import { getErrorMessage } from "@/lib/notifications";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  CardDescription,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type Props = {
  onLogin: (user: User) => void;
  onRegisterClick: () => void;
};

export default function Login({ onLogin, onRegisterClick }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ??
            "Prisijungimas nepavyko. Patikrinkite duomenis ir bandykite dar kartą.",
        );
      }

      onLogin(data.user);
    } catch (err) {
      setError(
        getErrorMessage(
          err,
          "Nepavyko prisijungti. Patikrinkite duomenis ir bandykite dar kartą.",
        ),
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-muted/30 p-4">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-2xl">FinTrack</CardTitle>
          <CardDescription>
            Prisijunkite, kad tvarkytumėte savo finansus
          </CardDescription>
        </CardHeader>

        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">El. Paštas</Label>
              <Input
                id="email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Slaptažodis</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}

            <Button className="w-full" disabled={loading} type="submit">
              {loading ? "Prisijungiama..." : "Prisijungti"}
            </Button>
            <p className="text-center text-sm text-muted-foreground">
              Neturite paskyros?{" "}
              <button
                type="button"
                onClick={onRegisterClick}
                className="font-medium text-primary hover:underline"
              >
                Sukurti paskyrą
              </button>
            </p>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
