import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import DatePicker from "@/components/forms/date-picker";
import {
  emptyFilters,
  type TransactionCategory,
  type TransactionFiltersValue,
} from "@/types/transaction";

type Props = {
  filters: TransactionFiltersValue;
  categories: TransactionCategory[];
  onChange: (filters: TransactionFiltersValue) => void;
};

export default function TransactionFilters({
  filters,
  categories,
  onChange,
}: Props) {
  function update(key: keyof TransactionFiltersValue, value: string) {
    onChange({
      ...filters,
      [key]: value,
      ...(key === "type" ? { category: "" } : {}),
    });
  }

  const availableCategories = categories.filter(
    (category) => !filters.type || category.tipas === filters.type,
  );

  return (
    <div className="space-y-4 rounded-xl border p-4">
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <div className="space-y-2">
          <Label htmlFor="search">Paieška</Label>
          <Input
            id="search"
            placeholder="Ieškoti..."
            value={filters.search}
            onChange={(e) => update("search", e.target.value)}
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="type">Tipas</Label>
          <Select
            value={filters.type || undefined}
            onValueChange={(value) =>
              update("type", typeof value === "string" ? value : "")
            }
          >
            <SelectTrigger id="type" className="w-full">
              <SelectValue placeholder="Visi tipai" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="pajamos">Pajamos</SelectItem>
              <SelectItem value="islaidos">Išlaidos</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="category">Kategorija</Label>
          <Select
            value={filters.category || undefined}
            onValueChange={(value) =>
              update("category", typeof value === "string" ? value : "")
            }
          >
            <SelectTrigger id="category" className="w-full">
              <SelectValue placeholder="Visos kategorijos" />
            </SelectTrigger>
            <SelectContent>
              {availableCategories.map((category) => (
                <SelectItem key={category.id} value={category.pavadinimas}>
                  {category.pavadinimas}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateFrom">Data nuo</Label>
          <DatePicker
            id="dateFrom"
            value={filters.date_from}
            onChange={(value) => update("date_from", value)}
            allowClear
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="dateTo">Data iki</Label>
          <DatePicker
            id="dateTo"
            value={filters.date_to}
            onChange={(value) => update("date_to", value)}
            allowClear
          />
        </div>
      </div>

      <div className="flex justify-end">
        <Button
          type="button"
          variant="outline"
          onClick={() => onChange({ ...emptyFilters })}
        >
          Išvalyti filtrus
        </Button>
      </div>
    </div>
  );
}
