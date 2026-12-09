import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Login from "@/pages/login";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me", {
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (!response.ok) return null;
        const data = await response.json();
        return data.user as User;
      })
      .then(setUser)
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  async function logout() {
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Logout failed");
      }

      setUser(null);
    } catch {
      alert("Unable to log out. Please try again.");
    }
  }

  if (loading) {
    return <p className="p-8">Loading...</p>;
  }

  if (!user) {
    return <Login onLogin={setUser} />;
  }

  return (
    <main className="mx-auto max-w-4xl space-y-6 p-8">
      <header className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">FinTrack</h1>
        <Button variant="outline" onClick={logout}>
          Logout
        </Button>
      </header>

      <section className="rounded-xl border p-6">
        <h2 className="text-xl font-semibold">Welcome, {user.name}!</h2>
        <p className="text-muted-foreground">Role: {user.role}</p>
      </section>
    </main>
  );
}
