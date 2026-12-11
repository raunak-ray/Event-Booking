"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_includesString,
  globalFilteringFeature,
  type PaginationState,
  type RowData,
  rowPaginationFeature,
  rowSortingFeature,
  type SortingState,
  sortFn_alphanumeric,
  tableFeatures,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Search,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

export const dataTableFeatures = tableFeatures({
  columnFilteringFeature,
  globalFilteringFeature,
  rowSortingFeature,
  rowPaginationFeature,
  filteredRowModel: createFilteredRowModel(),
  sortedRowModel: createSortedRowModel(),
  paginatedRowModel: createPaginatedRowModel(),
  filterFns: {
    includesString: filterFn_includesString,
  },
  sortFns: {
    alphanumeric: sortFn_alphanumeric,
  },
});

export type DataTableFeatures = typeof dataTableFeatures;

export type DataTableColumnDef<
  TData extends RowData,
  TValue = unknown,
> = ColumnDef<DataTableFeatures, TData, TValue>;

export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

interface DataTableColumnHeaderProps {
  title: string;
  sorted: false | "asc" | "desc";
  canSort: boolean;
  onToggleSort: () => void;
  className?: string;
}

export function DataTableColumnHeader({
  title,
  sorted,
  canSort,
  onToggleSort,
  className,
}: DataTableColumnHeaderProps) {
  if (!canSort) {
    return <span className={className}>{title}</span>;
  }

  return (
    <Button
      type="button"
      variant="ghost"
      size="sm"
      onClick={onToggleSort}
      className={cn(
        "-ml-2 h-8 px-2 font-medium text-muted-foreground hover:text-foreground",
        className,
      )}
    >
      <span>{title}</span>
      {sorted === "asc" ? (
        <ArrowUp className="size-3.5" />
      ) : sorted === "desc" ? (
        <ArrowDown className="size-3.5" />
      ) : (
        <ArrowUpDown className="size-3.5 opacity-60" />
      )}
    </Button>
  );
}

interface DataTableSkeletonProps {
  columns?: number;
  rows?: number;
  showSearch?: boolean;
}

export function DataTableSkeleton({
  columns = 5,
  rows = 4,
  showSearch = true,
}: DataTableSkeletonProps) {
  return (
    <div className="flex flex-col gap-3">
      {showSearch && (
        <div className="flex items-center justify-between gap-3">
          <Skeleton className="h-9 w-full max-w-xs" />
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader className="bg-muted/40">
            <TableRow className="hover:bg-transparent">
              {Array.from({ length: columns }).map((_, index) => (
                <TableHead key={`skeleton-head-${index + 1}`} className="px-4">
                  <Skeleton className="h-3.5 w-20" />
                </TableHead>
              ))}
            </TableRow>
          </TableHeader>
          <TableBody>
            {Array.from({ length: rows }).map((_, rowIndex) => (
              <TableRow key={`skeleton-row-${rowIndex + 1}`}>
                {Array.from({ length: columns }).map((__, cellIndex) => (
                  <TableCell
                    key={`skeleton-cell-${rowIndex + 1}-${cellIndex + 1}`}
                    className="px-4 py-3"
                  >
                    <Skeleton
                      className={cn(
                        "h-4",
                        cellIndex === 0
                          ? "w-24"
                          : cellIndex === 2
                            ? "w-44"
                            : "w-16",
                      )}
                    />
                  </TableCell>
                ))}
              </TableRow>
            ))}
          </TableBody>
        </Table>

        <div className="flex flex-col items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3 sm:flex-row">
          <Skeleton className="h-4 w-40" />
          <div className="flex items-center gap-1.5">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="size-8" />
            <Skeleton className="size-8" />
            <Skeleton className="h-8 w-16" />
          </div>
        </div>
      </div>
    </div>
  );
}

interface DataTableProps<TData extends RowData> {
  // biome-ignore lint/suspicious/noExplicitAny: Column defs mix heterogeneous cell value types
  columns: DataTableColumnDef<TData, any>[];
  data: TData[];
  searchPlaceholder?: string;
  searchDebounceMs?: number;
  searchColumnId?: string;
  searchable?: boolean;
  toolbar?: ReactNode;
  pageSize?: number;
  itemLabel?: string;
  emptyMessage?: string;
  isLoading?: boolean;
  skeletonRows?: number;
  onRowClick?: (row: TData) => void;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  searchPlaceholder = "Search...",
  searchDebounceMs = 300,
  searchColumnId,
  searchable = true,
  toolbar,
  pageSize = 5,
  itemLabel = "results",
  emptyMessage = "No results found.",
  isLoading = false,
  skeletonRows = pageSize,
  onRowClick,
}: DataTableProps<TData>) {
  const [searchValue, setSearchValue] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchValue.trim();

      if (searchColumnId) {
        setColumnFilters(
          normalized ? [{ id: searchColumnId, value: normalized }] : [],
        );
      } else {
        setGlobalFilter(normalized);
      }

      setPagination((prev) =>
        prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 },
      );
    }, searchDebounceMs);

    return () => clearTimeout(timer);
  }, [searchValue, searchColumnId, searchDebounceMs]);

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    state: {
      columnFilters,
      globalFilter,
      sorting,
      pagination,
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
  });

  if (isLoading) {
    return (
      <DataTableSkeleton
        columns={columns.length}
        rows={skeletonRows}
        showSearch={searchable}
      />
    );
  }

  const rows = table.getRowModel().rows;
  const totalCount = table.getRowCount();
  const pageCount = Math.max(table.getPageCount(), 1);
  const { pageIndex, pageSize: currentPageSize } = table.state.pagination;
  const startRow = totalCount === 0 ? 0 : pageIndex * currentPageSize + 1;
  const endRow = Math.min((pageIndex + 1) * currentPageSize, totalCount);

  return (
    <div className="flex flex-col gap-3">
      {(searchable || toolbar) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          {searchable ? (
            <div className="relative w-full">
              <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                value={searchValue}
                onChange={(e) => setSearchValue(e.target.value)}
                placeholder={searchPlaceholder}
                aria-label={searchPlaceholder}
                className="pl-9 pr-8"
              />
              {searchValue && (
                <button
                  type="button"
                  onClick={() => setSearchValue("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-sm p-0.5 text-muted-foreground transition-colors hover:text-foreground"
                >
                  <X className="size-3.5" />
                </button>
              )}
            </div>
          ) : (
            <div />
          )}

          {toolbar && <div className="flex items-center gap-2">{toolbar}</div>}
        </div>
      )}

      <div className="overflow-hidden rounded-lg border border-border bg-card">
        <Table>
          <TableHeader className="bg-muted/40">
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="hover:bg-transparent">
                {headerGroup.headers.map((header) => (
                  <TableHead
                    key={header.id}
                    className="px-4 py-3 text-xs font-medium text-muted-foreground"
                  >
                    {header.isPlaceholder ? null : (
                      <table.FlexRender header={header} />
                    )}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {rows.length > 0 ? (
              rows.map((row) => (
                <TableRow
                  key={row.id}
                  onClick={
                    onRowClick ? () => onRowClick(row.original) : undefined
                  }
                  className={cn(onRowClick && "cursor-pointer")}
                >
                  {row.getAllCells().map((cell) => (
                    <TableCell key={cell.id} className="px-4 py-3">
                      <table.FlexRender cell={cell} />
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow className="hover:bg-transparent">
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  {emptyMessage}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3 sm:flex-row">
          <p className="text-xs text-muted-foreground tabular-nums">
            {totalCount === 0
              ? `Showing 0 of 0 ${itemLabel}`
              : `Showing ${startRow}–${endRow} of ${totalCount} ${itemLabel}`}
          </p>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => table.previousPage()}
              disabled={!table.getCanPreviousPage()}
            >
              <ChevronLeft className="size-3.5" />
              <span>Previous</span>
            </Button>

            {Array.from({ length: pageCount }).map((_, index) => (
              <Button
                key={`page-${index + 1}`}
                type="button"
                variant={index === pageIndex ? "default" : "outline"}
                size="icon-sm"
                onClick={() => table.setPageIndex(index)}
                className="tabular-nums"
              >
                {index + 1}
              </Button>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => table.nextPage()}
              disabled={!table.getCanNextPage()}
            >
              <span>Next</span>
              <ChevronRight className="size-3.5" />
            </Button>
          </div>
        </footer>
      </div>
    </div>
  );
}
