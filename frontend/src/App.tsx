import { useEffect, useState } from "react";
import {
  Navigate,
  Outlet,
  Route,
  Routes,
  useNavigate,
} from "react-router";
import AppLayout from "@/layouts/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Transactions from "@/pages/Transactions";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

function PlaceholderPage({ title }: { title: string }) {
  return (
    <div className="space-y-3">
      <h1 className="text-3xl font-bold">{title}</h1>
      <p className="text-muted-foreground">
        Šio puslapio funkcionalumas dar neįgyvendintas.
      </p>
    </div>
  );
}

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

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

  function handleAuthentication(authenticatedUser: User) {
    setUser(authenticatedUser);
    setError("");
    navigate("/", { replace: true });
  }

  async function logout() {
    setError("");

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Nepavyko atsijungti.");
      }

      setUser(null);
      navigate("/login", { replace: true });
    } catch {
      setError("Nepavyko atsijungti. Bandykite dar kartą.");
    }
  }

  if (loading) {
    return <p className="p-8">Kraunama...</p>;
  }

  const isAdmin = user?.role === "administratorius";

  return (
    <Routes>
      <Route
        path="/login"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Login
              onLogin={handleAuthentication}
              onRegisterClick={() => navigate("/register")}
            />
          )
        }
      />
      <Route
        path="/register"
        element={
          user ? (
            <Navigate to="/" replace />
          ) : (
            <Register
              onRegister={handleAuthentication}
              onLoginClick={() => navigate("/login")}
            />
          )
        }
      />

      <Route
        path="/"
        element={
          user ? (
            <AppLayout user={user} error={error} onLogout={logout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route index element={<Dashboard />} />
        <Route path="transactions" element={<Transactions />} />

        <Route
          element={
            isAdmin ? <Outlet /> : <Navigate to="/" replace />
          }
        >
          <Route
            path="users"
            element={<PlaceholderPage title="Naudotojų valdymas" />}
          />
          <Route
            path="categories"
            element={<PlaceholderPage title="Kategorijų valdymas" />}
          />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? "/" : "/login"} replace />}
      />
    </Routes>
  );
}
