"use client";

import { Check, ChevronsUpDown, Plus, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { EVENT_CATEGORIES } from "../../events/schemas/event.schema";

interface CategoryComboboxProps {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options?: readonly string[];
  placeholder?: string;
  ariaInvalid?: boolean;
}

export function CategoryCombobox({
  id,
  value,
  onChange,
  options = EVENT_CATEGORIES,
  placeholder = "Select or type category...",
  ariaInvalid,
}: CategoryComboboxProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");

  const trimmedQuery = query.trim();

  const filteredOptions = useMemo(() => {
    if (!trimmedQuery) return options;
    const needle = trimmedQuery.toLowerCase();
    return options.filter((option) => option.toLowerCase().includes(needle));
  }, [options, trimmedQuery]);

  const hasExactMatch = useMemo(() => {
    if (!trimmedQuery) return true;
    const needle = trimmedQuery.toLowerCase();
    return options.some((option) => option.toLowerCase() === needle);
  }, [options, trimmedQuery]);

  function selectValue(next: string) {
    onChange(next.trim().toLowerCase());
    setQuery("");
    setOpen(false);
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            id={id}
            type="button"
            variant="outline"
            role="combobox"
            aria-expanded={open}
            aria-invalid={ariaInvalid}
            className={cn(
              "w-full justify-between font-normal",
              value ? "capitalize text-foreground" : "text-muted-foreground",
            )}
          />
        }
      >
        <span className="truncate">{value || placeholder}</span>
        <ChevronsUpDown className="size-4 shrink-0 opacity-50" />
      </PopoverTrigger>

      <PopoverContent align="start" className="w-72 p-2">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                if (trimmedQuery.length >= 2) {
                  selectValue(trimmedQuery);
                } else if (filteredOptions[0]) {
                  selectValue(filteredOptions[0]);
                }
              }
            }}
            placeholder="Search or write your own..."
            className="h-8 pl-8 text-sm"
          />
        </div>

        <div className="max-h-52 overflow-y-auto pt-1">
          {trimmedQuery.length >= 2 && !hasExactMatch && (
            <button
              type="button"
              onClick={() => selectValue(trimmedQuery)}
              className="mb-1 flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm font-medium text-primary hover:bg-accent"
            >
              <Plus className="size-3.5 shrink-0" />
              <span className="truncate">Use &ldquo;{trimmedQuery}&rdquo;</span>
            </button>
          )}

          {filteredOptions.length > 0 ? (
            filteredOptions.map((option) => {
              const isSelected = value.toLowerCase() === option.toLowerCase();
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => selectValue(option)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-md px-2 py-1.5 text-left text-sm capitalize hover:bg-accent hover:text-accent-foreground",
                    isSelected && "bg-accent font-medium",
                  )}
                >
                  <span>{option}</span>
                  {isSelected && <Check className="size-3.5 shrink-0" />}
                </button>
              );
            })
          ) : (
            <p className="px-2 py-3 text-center text-xs text-muted-foreground">
              {trimmedQuery.length < 2
                ? "Type at least 2 characters to add a custom category."
                : "No preset match — use the custom option above."}
            </p>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
