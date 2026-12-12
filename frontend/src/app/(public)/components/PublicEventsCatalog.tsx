"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { usePublicEvents } from "../hooks/usePublicEvents";
import {
  ALL_CATEGORIES,
  type CategoryOption,
  PublicEventsFilters,
} from "./PublicEventsFilters";
import { PublicEventsResults } from "./PublicEventsResults";

export function PublicEventsCatalog() {
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);

  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);

    return () => clearTimeout(timer);
  }, [searchInput]);

  const {
    data,
    isPending,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    isError,
    error,
    refetch,
  } = usePublicEvents({
    search: debouncedSearch,
    category,
  });

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || !hasNextPage) return;

    const scrollRoot = sentinel.closest("main");
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting && !isFetchingNextPage) {
          void fetchNextPage();
        }
      },
      {
        root: scrollRoot,
        rootMargin: "240px 0px",
      },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage, fetchNextPage]);

  const events = useMemo(
    () => data?.pages.flatMap((page) => page.events) ?? [],
    [data?.pages],
  );

  const totalEvents = data?.pages[0]?.pagination.total ?? 0;

  const categoryOptions = useMemo<CategoryOption[]>(() => {
    const categories = data?.pages[0]?.categories ?? [];
    return [
      { label: "All categories", value: ALL_CATEGORIES },
      ...categories.map((item) => ({ label: item, value: item })),
    ];
  }, [data?.pages]);

  const hasActiveFilters =
    Boolean(searchInput.trim()) || category !== ALL_CATEGORIES;
  const showEventCount = !isPending && !isError && events.length > 0;

  function resetFilters() {
    setSearchInput("");
    setDebouncedSearch("");
    setCategory(ALL_CATEGORIES);
  }

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-1 flex-col gap-8 px-4 py-8 sm:px-6">
      <section className="flex flex-col gap-5">
        <div className="flex flex-col justify-between gap-3 md:flex-row md:items-end">
          <div>
            <h1 className="font-bold tracking-tight text-foreground text-lg md:text-xl">
              Discover upcoming events
            </h1>
            <p className="mt-1.5 text-muted-foreground text-xs md:text-sm">
              Conferences, live performances, and design workshops with instant
              digital passes.
            </p>
          </div>
          {showEventCount && (
            <p className="text-sm text-muted-foreground tabular-nums">
              Showing {events.length} of {totalEvents} events
            </p>
          )}
        </div>

        <PublicEventsFilters
          search={searchInput}
          category={category}
          categoryOptions={categoryOptions}
          onSearchChange={setSearchInput}
          onCategoryChange={setCategory}
        />
      </section>

      <PublicEventsResults
        events={events}
        isPending={isPending}
        isError={isError}
        error={error}
        isFetchingNextPage={isFetchingNextPage}
        hasNextPage={hasNextPage}
        hasActiveFilters={hasActiveFilters}
        sentinelRef={sentinelRef}
        onRetry={() => refetch()}
        onResetFilters={resetFilters}
        onLoadMore={() => fetchNextPage()}
      />
    </div>
  );
}
