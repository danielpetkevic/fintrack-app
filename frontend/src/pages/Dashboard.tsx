import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowDownCircle, ArrowUpCircle, Wallet } from "lucide-react";

export default function Dashboard() {
  const summary = [
    {
      title: "Mėnesio pajamos",
      icon: ArrowUpCircle,
    },
    {
      title: "Mėnesio išlaidos",
      icon: ArrowDownCircle,
    },
    {
      title: "Mėnesio likutis",
      icon: Wallet,
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Finansų apžvalga</h1>
        <p className="text-muted-foreground">
          Jūsų mėnesio pajamų ir išlaidų suvestinė
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {summary.map((item) => {
          const Icon = item.icon;

          return (
            <Card key={item.title}>
              <CardHeader className="flex flex-row items-center justify-between">
                <CardTitle className="text-sm font-medium">
                  {item.title}
                </CardTitle>
                <Icon className="size-5 text-muted-foreground" />
              </CardHeader>

              <CardContent>
                <p className="text-2xl font-bold">— €</p>
                <p className="text-xs text-muted-foreground">
                  Duomenys dar neįkelti
                </p>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Paskutinės operacijos</CardTitle>
        </CardHeader>

        <CardContent>
          <p className="py-8 text-center text-muted-foreground">
            Operacijos kol kas nerodomos.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
