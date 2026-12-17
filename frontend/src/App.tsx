import { useEffect, useRef, useState } from "react";
import { Navigate, Outlet, Route, Routes, useNavigate } from "react-router";
import { toast } from "sonner";
import AppLayout from "@/layouts/AppLayout";
import Dashboard from "@/pages/Dashboard";
import Login from "@/pages/Login";
import Register from "@/pages/Register";
import Transactions from "@/pages/Transactions";
import Budgets from "@/pages/Budgets";
import Users from "@/pages/admin/Users";
import Categories from "./pages/admin/Categories";
import { showErrorToast } from "@/lib/notifications";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

export default function App() {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [loggingOut, setLoggingOut] = useState(false);
  const authErrorNotified = useRef(false);

  useEffect(() => {
    fetch("/api/auth/me", {
      credentials: "same-origin",
    })
      .then(async (response) => {
        if (response.status === 401) return null;

        const data = await response.json();

        if (!response.ok) {
          throw new Error(
            data.message ?? "Nepavyko patikrinti prisijungimo būsenos.",
          );
        }

        return data.user as User;
      })
      .then(setUser)
      .catch((error: unknown) => {
        setUser(null);

        if (!authErrorNotified.current) {
          authErrorNotified.current = true;
          showErrorToast(error, "Nepavyko patikrinti prisijungimo būsenos.");
        }
      })
      .finally(() => setLoading(false));
  }, []);

  function handleAuthentication(authenticatedUser: User) {
    setUser(authenticatedUser);
    navigate("/", { replace: true });
  }

  async function logout() {
    if (loggingOut) return;

    setLoggingOut(true);

    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });

      if (!response.ok) {
        throw new Error("Nepavyko atsijungti.");
      }

      toast.success("Sėkmingai atsijungėte.");
      setUser(null);
      navigate("/login", { replace: true });
    } catch (error) {
      showErrorToast(error, "Nepavyko atsijungti. Bandykite dar kartą.");
    } finally {
      setLoggingOut(false);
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
            <AppLayout user={user} loggingOut={loggingOut} onLogout={logout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      >
        <Route
          element={isAdmin ? <Navigate to="/users" replace /> : <Outlet />}
        >
          <Route index element={<Dashboard />} />
          <Route path="transactions" element={<Transactions />} />
          <Route path="budgets" element={<Budgets />} />
        </Route>

        <Route element={isAdmin ? <Outlet /> : <Navigate to="/" replace />}>
          <Route path="users" element={<Users />} />
          <Route path="categories" element={<Categories />} />
        </Route>
      </Route>

      <Route
        path="*"
        element={<Navigate to={user ? "/" : "/login"} replace />}
      />
    </Routes>
  );
}
