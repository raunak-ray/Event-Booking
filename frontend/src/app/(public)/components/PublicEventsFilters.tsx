import { Search, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const ALL_CATEGORIES = "all";

export type CategoryOption = {
  label: string;
  value: string;
};

type PublicEventsFiltersProps = {
  search: string;
  category: string;
  categoryOptions: CategoryOption[];
  onSearchChange: (value: string) => void;
  onCategoryChange: (value: string) => void;
};

export function PublicEventsFilters({
  search,
  category,
  categoryOptions,
  onSearchChange,
  onCategoryChange,
}: PublicEventsFiltersProps) {
  const selectedCategoryLabel =
    categoryOptions.find((option) => option.value === category)?.label ??
    "All categories";

  return (
    <Card className="bg-card/80">
      <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-[minmax(0,1fr)_14rem]">
        <div className="flex flex-col gap-1.5">
          <Label htmlFor="public-events-search" className="text-xs">
            Search
          </Label>
          <div className="relative flex items-center">
            <Search className="pointer-events-none absolute left-3 size-4 text-muted-foreground" />
            <Input
              id="public-events-search"
              type="search"
              value={search}
              onChange={(event) => onSearchChange(event.target.value)}
              placeholder="Search by name, code, or venue..."
              className="pr-9 pl-9"
            />
            {search && (
              <Button
                type="button"
                variant="ghost"
                size="icon-xs"
                aria-label="Clear search"
                onClick={() => onSearchChange("")}
                className="absolute top-1/2 right-1.5 -translate-y-1/2 text-muted-foreground"
              >
                <X className="size-3.5" />
              </Button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <Label className="text-xs">Category</Label>
          <Select
            value={category}
            onValueChange={(value) => onCategoryChange(value ?? ALL_CATEGORIES)}
          >
            <SelectTrigger className="w-full capitalize">
              <SelectValue>{selectedCategoryLabel}</SelectValue>
            </SelectTrigger>
            <SelectContent>
              {categoryOptions.map((option) => (
                <SelectItem key={option.value} value={option.value}>
                  <span className="capitalize">{option.label}</span>
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </CardContent>
    </Card>
  );
}
