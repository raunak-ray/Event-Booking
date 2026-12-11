"use client";

import {
  type ColumnDef,
  type ColumnFiltersState,
  columnFilteringFeature,
  createColumnHelper,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  filterFn_equalsString,
  filterFn_includesString,
  globalFilteringFeature,
  type PaginationState,
  type RowData,
  rowPaginationFeature,
  rowSortingFeature,
  type SortingState,
  sortFn_alphanumeric,
  tableFeatures,
  type Updater,
  useTable,
} from "@tanstack/react-table";
import {
  ArrowDown,
  ArrowUp,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  MoreHorizontal,
  Search,
  X,
} from "lucide-react";
import { type ReactNode, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
    equalsString: filterFn_equalsString,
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

export type DataTableFilterOption = {
  label: string;
  value: string;
};

export function createDataTableColumnHelper<TData extends RowData>() {
  return createColumnHelper<DataTableFeatures, TData>();
}

function getPaginationItems(
  currentPage: number,
  totalPages: number,
): (number | "ellipsis")[] {
  if (totalPages <= 7) {
    return Array.from({ length: totalPages }, (_, index) => index);
  }

  if (currentPage <= 3) {
    return [0, 1, 2, 3, 4, "ellipsis", totalPages - 1];
  }

  if (currentPage >= totalPages - 4) {
    return [
      0,
      "ellipsis",
      totalPages - 5,
      totalPages - 4,
      totalPages - 3,
      totalPages - 2,
      totalPages - 1,
    ];
  }

  return [
    0,
    "ellipsis",
    currentPage - 1,
    currentPage,
    currentPage + 1,
    "ellipsis",
    totalPages - 1,
  ];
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

export function DataTablePagination({
  pageIndex,
  pageSize,
  totalCount,
  pageCount,
  canPreviousPage,
  canNextPage,
  onPreviousPage,
  onNextPage,
  onPageIndexChange,
  itemLabel = "results",
  className,
}: {
  pageIndex: number;
  pageSize: number;
  totalCount: number;
  pageCount: number;
  canPreviousPage: boolean;
  canNextPage: boolean;
  onPreviousPage: () => void;
  onNextPage: () => void;
  onPageIndexChange: (pageIndex: number) => void;
  itemLabel?: string;
  className?: string;
}) {
  const safePageCount = Math.max(pageCount, 1);
  const startRow = totalCount === 0 ? 0 : pageIndex * pageSize + 1;
  const endRow = Math.min((pageIndex + 1) * pageSize, totalCount);
  const paginationItems = getPaginationItems(pageIndex, safePageCount);

  return (
    <footer
      className={cn(
        "flex flex-col items-center justify-between gap-3 border-t border-border bg-muted/20 px-4 py-3 sm:flex-row",
        className,
      )}
    >
      <p className="text-xs text-muted-foreground tabular-nums">
        {totalCount === 0
          ? `Showing 0 of 0 ${itemLabel}`
          : `Showing ${startRow}–${endRow} of ${totalCount} ${itemLabel}`}
      </p>

      <nav
        aria-label="Table pagination"
        className="flex flex-wrap items-center justify-center gap-1"
      >
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onPreviousPage}
          disabled={!canPreviousPage}
        >
          <ChevronLeft className="size-3.5" />
          <span className="hidden sm:inline">Previous</span>
        </Button>

        {paginationItems.map((item, idx) =>
          item === "ellipsis" ? (
            <span
              key={`ellipsis-${idx < 3 ? "start" : "end"}`}
              aria-hidden="true"
              className="inline-flex size-8 items-center justify-center text-muted-foreground"
            >
              <MoreHorizontal className="size-4" />
            </span>
          ) : (
            <Button
              key={`page-${item + 1}`}
              type="button"
              variant={item === pageIndex ? "default" : "outline"}
              size="icon-sm"
              aria-current={item === pageIndex ? "page" : undefined}
              onClick={() => onPageIndexChange(item)}
              className="tabular-nums"
            >
              {item + 1}
            </Button>
          ),
        )}

        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onNextPage}
          disabled={!canNextPage}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRight className="size-3.5" />
        </Button>
      </nav>
    </footer>
  );
}

interface DataTableSkeletonProps {
  columns?: number;
  rows?: number;
  showSearch?: boolean;
  showFilter?: boolean;
}

export function DataTableSkeleton({
  columns = 5,
  rows = 4,
  showSearch = true,
  showFilter = false,
}: DataTableSkeletonProps) {
  return (
    <div className="flex flex-col gap-3">
      {(showSearch || showFilter) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {showSearch && <Skeleton className="h-8 w-full flex-1" />}
          {showFilter && <Skeleton className="h-8 w-full shrink-0 sm:w-48" />}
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
  showFilter?: boolean;
  filterOptions?: DataTableFilterOption[];
  filterValue?: string;
  filterDefaultValue?: string;
  filterPlaceholder?: string;
  filterColumnId?: string;
  onFilterChange?: (value: string) => void;
  toolbar?: ReactNode;
  pageSize?: number;
  manualPagination?: boolean;
  pageIndex?: number;
  pageCount?: number;
  rowCount?: number;
  onPageChange?: (pageIndex: number) => void;
  onSearchChange?: (search: string) => void;
  itemLabel?: string;
  emptyMessage?: string;
  isLoading?: boolean;
  isFetching?: boolean;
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
  showFilter = false,
  filterOptions,
  filterValue: controlledFilterValue,
  filterDefaultValue = "",
  filterPlaceholder = "Filter...",
  filterColumnId,
  onFilterChange,
  toolbar,
  pageSize = 5,
  manualPagination = false,
  pageIndex: controlledPageIndex,
  pageCount: controlledPageCount,
  rowCount: controlledRowCount,
  onPageChange,
  onSearchChange,
  itemLabel = "results",
  emptyMessage = "No results found.",
  isLoading = false,
  isFetching = false,
  skeletonRows = pageSize,
  onRowClick,
}: DataTableProps<TData>) {
  const [searchValue, setSearchValue] = useState("");
  const [globalFilter, setGlobalFilter] = useState("");
  const [internalFilterValue, setInternalFilterValue] =
    useState(filterDefaultValue);
  const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
  const [sorting, setSorting] = useState<SortingState>([]);
  const [pagination, setPagination] = useState<PaginationState>({
    pageIndex: 0,
    pageSize,
  });
  const lastEmittedSearchRef = useRef("");

  const activeFilterValue = controlledFilterValue ?? internalFilterValue;
  const activePagination: PaginationState =
    controlledPageIndex !== undefined
      ? { pageIndex: controlledPageIndex, pageSize }
      : pagination;

  useEffect(() => {
    const timer = setTimeout(() => {
      const normalized = searchValue.trim();

      if (onSearchChange) {
        if (normalized !== lastEmittedSearchRef.current) {
          lastEmittedSearchRef.current = normalized;
          onSearchChange(normalized);
        }
        return;
      }

      if (searchColumnId) {
        setColumnFilters((prev) => {
          const withoutSearch = prev.filter(
            (item) => item.id !== searchColumnId,
          );
          return normalized
            ? [...withoutSearch, { id: searchColumnId, value: normalized }]
            : withoutSearch;
        });
      } else {
        setGlobalFilter(normalized);
      }

      setPagination((prev) =>
        prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 },
      );
    }, searchDebounceMs);

    return () => clearTimeout(timer);
  }, [searchValue, searchColumnId, searchDebounceMs, onSearchChange]);

  function handleFilterSelect(nextValue: string) {
    if (controlledFilterValue === undefined) {
      setInternalFilterValue(nextValue);
    }

    if (onFilterChange) {
      onFilterChange(nextValue);
      return;
    }

    if (filterColumnId) {
      setColumnFilters((prev) => {
        const withoutCol = prev.filter((item) => item.id !== filterColumnId);
        return nextValue && nextValue !== filterDefaultValue
          ? [...withoutCol, { id: filterColumnId, value: nextValue }]
          : withoutCol;
      });
      setPagination((prev) =>
        prev.pageIndex === 0 ? prev : { ...prev, pageIndex: 0 },
      );
    }
  }

  function handlePaginationChange(updater: Updater<PaginationState>) {
    const next =
      typeof updater === "function" ? updater(activePagination) : updater;

    if (onPageChange) {
      onPageChange(next.pageIndex);
      return;
    }

    setPagination(next);
  }

  const table = useTable({
    features: dataTableFeatures,
    columns,
    data,
    manualPagination,
    pageCount: controlledPageCount,
    rowCount: controlledRowCount,
    state: {
      columnFilters,
      globalFilter,
      sorting,
      pagination: activePagination,
    },
    onColumnFiltersChange: setColumnFilters,
    onGlobalFilterChange: setGlobalFilter,
    onSortingChange: setSorting,
    onPaginationChange: handlePaginationChange,
  });

  const hasFilter = Boolean(
    showFilter && filterOptions && filterOptions.length > 0,
  );

  if (isLoading) {
    return (
      <DataTableSkeleton
        columns={columns.length}
        rows={skeletonRows}
        showSearch={searchable}
        showFilter={hasFilter}
      />
    );
  }

  const rows = table.getRowModel().rows;
  const totalCount = table.getRowCount();
  const pageCount = Math.max(table.getPageCount(), 1);
  const { pageIndex, pageSize: currentPageSize } = table.state.pagination;
  const selectedFilterLabel =
    filterOptions?.find((option) => option.value === activeFilterValue)
      ?.label ?? filterPlaceholder;

  return (
    <div className="flex flex-col gap-3">
      {(searchable || hasFilter || toolbar) && (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          {searchable && (
            <div className="relative w-full flex-1">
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
          )}

          {hasFilter && filterOptions && (
            <Select
              value={activeFilterValue}
              onValueChange={(nextValue) => {
                if (nextValue === null) return;
                handleFilterSelect(nextValue);
              }}
            >
              <SelectTrigger
                aria-label={filterPlaceholder}
                className="w-full shrink-0 capitalize sm:w-48"
              >
                <SelectValue placeholder={filterPlaceholder}>
                  {selectedFilterLabel}
                </SelectValue>
              </SelectTrigger>
              <SelectContent align="center">
                {filterOptions.map((option) => (
                  <SelectItem
                    key={option.value}
                    value={option.value}
                    className="capitalize"
                  >
                    {option.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}

          {toolbar && (
            <div className="flex shrink-0 items-center gap-2">{toolbar}</div>
          )}
        </div>
      )}

      <div
        className={cn(
          "overflow-hidden rounded-lg border border-border bg-card transition-opacity",
          isFetching && "opacity-70",
        )}
      >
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

        <DataTablePagination
          pageIndex={pageIndex}
          pageSize={currentPageSize}
          totalCount={totalCount}
          pageCount={pageCount}
          canPreviousPage={table.getCanPreviousPage()}
          canNextPage={table.getCanNextPage()}
          onPreviousPage={() => table.previousPage()}
          onNextPage={() => table.nextPage()}
          onPageIndexChange={(nextIndex) => table.setPageIndex(nextIndex)}
          itemLabel={itemLabel}
        />
      </div>
    </div>
  );
}
