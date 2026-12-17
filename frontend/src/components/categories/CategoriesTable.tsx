import { Pencil, Power, PowerOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import type { Category } from "@/types/category";

type Props = {
  categories: Category[];
  onEdit: (category: Category) => void;
  onStatusChange: (category: Category) => void;
};

export default function CategoriesTable({
  categories,
  onEdit,
  onStatusChange,
}: Props) {
  if (categories.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        Kategorijų nerasta.
      </p>
    );
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Pavadinimas</TableHead>
          <TableHead>Tipas</TableHead>
          <TableHead>Būsena</TableHead>
          <TableHead className="text-right">Veiksmai</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {categories.map((category) => {
          const active = Boolean(Number(category.aktyvi));

          return (
            <TableRow key={category.id}>
              <TableCell className="font-medium">
                {category.pavadinimas}
              </TableCell>

              <TableCell>
                {category.tipas === "pajamos" ? "Pajamos" : "Išlaidos"}
              </TableCell>

              <TableCell>
                <Badge variant={active ? "secondary" : "outline"}>
                  {active ? "Aktyvi" : "Neaktyvi"}
                </Badge>
              </TableCell>

              <TableCell>
                <div className="flex justify-end gap-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Redaguoti kategoriją"
                    onClick={() => onEdit(category)}
                  >
                    <Pencil className="size-4" />
                  </Button>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label={
                      active ? "Išjungti kategoriją" : "Aktyvuoti kategoriją"
                    }
                    onClick={() => onStatusChange(category)}
                  >
                    {active ? (
                      <PowerOff className="size-4" />
                    ) : (
                      <Power className="size-4" />
                    )}
                  </Button>
                </div>
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}
