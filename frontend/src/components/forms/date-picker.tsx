import { useState } from "react";
import { format, isValid, parseISO } from "date-fns";
import { lt } from "date-fns/locale";
import { CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  name?: string;
  value: string;
  onChange: (value: string) => void;
  disabled?: boolean;
  required?: boolean;
  allowClear?: boolean;
  placeholder?: string;
  className?: string;
  onlyMonthAndYear?: boolean;
};

const months = [
  "Sausis",
  "Vasaris",
  "Balandis",
  "Kovas",
  "Gegužė",
  "Birželis",
  "Liepa",
  "Rugpjūtis",
  "Rugsėjis",
  "Spalis",
  "Lapkritis",
  "Gruodis",
];

// Palaiko YYYY-MM ir YYYY-MM-DD formatus
function parseDate(value: string): Date | undefined {
  const normalized = /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(normalized)) {
    return undefined;
  }

  const date = parseISO(normalized);

  return isValid(date) && format(date, "yyyy-MM-dd") === normalized
    ? date
    : undefined;
}

export default function DatePicker({
  id,
  name,
  value,
  onChange,
  disabled = false,
  required = false,
  allowClear = false,
  placeholder = "Pasirinkite datą",
  className,
  onlyMonthAndYear = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const selectedDate = parseDate(value);

  const [year, setYear] = useState(
    () => selectedDate?.getFullYear() ?? new Date().getFullYear(),
  );

  function handleOpenChange(nextOpen: boolean) {
    if (nextOpen) {
      setYear(selectedDate?.getFullYear() ?? new Date().getFullYear());
    }

    setOpen(nextOpen);
  }

  function selectMonth(monthIndex: number) {
    const month = String(monthIndex + 1).padStart(2, "0");

    onChange(`${year}-${month}`);
    setOpen(false);
  }

  const displayValue = selectedDate
    ? onlyMonthAndYear
      ? format(selectedDate, "LLLL yyyy", { locale: lt })
      : format(selectedDate, "PPP", { locale: lt })
    : placeholder;

  return (
    <div className="grid gap-2">
      <Popover open={open} onOpenChange={handleOpenChange}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              disabled={disabled}
              aria-required={required}
              className={cn(
                "w-full justify-start text-left font-normal",
                !selectedDate && "text-muted-foreground",
                className,
              )}
            >
              <CalendarIcon className="mr-2 size-4" />
              {displayValue}
            </Button>
          }
        />

        <PopoverContent className="w-auto p-3" align="start">
          {onlyMonthAndYear ? (
            <div className="w-72 space-y-4">
              {/* Metų pasirinkimas */}
              <div className="flex items-center justify-between">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Ankstesni metai"
                  onClick={() => setYear(year - 1)}
                >
                  <ChevronLeft className="size-4" />
                </Button>

                <span className="font-semibold">{year}</span>

                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label="Kiti metai"
                  onClick={() => setYear(year + 1)}
                >
                  <ChevronRight className="size-4" />
                </Button>
              </div>

              {/* Mėnesių pasirinkimas */}
              <div className="grid grid-cols-3 gap-2">
                {months.map((month, index) => {
                  const isSelected =
                    selectedDate?.getFullYear() === year &&
                    selectedDate?.getMonth() === index;

                  return (
                    <Button
                      key={month}
                      type="button"
                      variant={isSelected ? "default" : "outline"}
                      size="sm"
                      aria-pressed={isSelected}
                      onClick={() => selectMonth(index)}
                    >
                      {month}
                    </Button>
                  );
                })}
              </div>
            </div>
          ) : (
            <Calendar
              mode="single"
              selected={selectedDate}
              onSelect={(date) => {
                if (!date) return;

                onChange(format(date, "yyyy-MM-dd"));
                setOpen(false);
              }}
              defaultMonth={selectedDate}
              locale={lt}
              autoFocus
            />
          )}

          {allowClear && value && (
            <div className="mt-3 border-t pt-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => {
                  onChange("");
                  setOpen(false);
                }}
              >
                Išvalyti datą
              </Button>
            </div>
          )}
        </PopoverContent>
      </Popover>

      {name && <input type="hidden" name={name} value={value} />}
    </div>
  );
}
