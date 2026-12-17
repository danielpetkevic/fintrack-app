import {
  ArrowLeftRight,
  LayoutDashboard,
  LogOut,
  Tags,
  Users,
  Wallet,
} from "lucide-react";
import { NavLink, Outlet } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type User = {
  id: number;
  name: string;
  email: string;
  role: string;
};

type Props = {
  user: User;
  loggingOut: boolean;
  onLogout: () => void;
};

export default function AppLayout({ user, loggingOut, onLogout }: Props) {
  const isAdmin = user.role === "administratorius";
  const navigation = isAdmin
    ? [
        {
          path: "/users",
          label: "Naudotojai",
          icon: Users,
        },
        {
          path: "/categories",
          label: "Kategorijos",
          icon: Tags,
        },
      ]
    : [
        {
          path: "/",
          label: "Apžvalga",
          icon: LayoutDashboard,
        },
        {
          path: "/transactions",
          label: "Operacijos",
          icon: ArrowLeftRight,
        },
        {
          path: "/budgets",
          label: "Biudžeto planavimas",
          icon: Wallet,
        },
      ];

  return (
    <div className="min-h-svh bg-background md:flex">
      <aside className="border-b bg-card md:sticky md:top-0 md:flex md:h-svh md:w-64 md:shrink-0 md:flex-col md:border-r md:border-b-0">
        <div className="flex items-center gap-3 border-b p-5">
          <Wallet className="size-7 text-primary" />
          <span className="text-xl font-bold">FinTrack</span>
        </div>

        <nav className="flex gap-1 overflow-x-auto p-3 md:min-h-0 md:flex-1 md:flex-col md:overflow-x-hidden md:overflow-y-auto">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === "/"}
                className={({ isActive }) =>
                  cn(
                    buttonVariants({
                      variant: isActive ? "secondary" : "ghost",
                    }),
                    "justify-start",
                  )
                }
              >
                <Icon className="size-4" />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t p-4 md:mt-auto">
          <p className="font-medium">{user.name}</p>
          <p className="mb-3 truncate text-sm text-muted-foreground">
            {user.email}
          </p>

          <Button
            type="button"
            variant="outline"
            className="w-full justify-start"
            onClick={onLogout}
            disabled={loggingOut}
          >
            <LogOut className="size-4" />
            {loggingOut ? "Atsijungiama..." : "Atsijungti"}
          </Button>
        </div>
      </aside>

      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
