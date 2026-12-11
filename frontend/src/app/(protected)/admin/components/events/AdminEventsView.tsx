"use client";

import { LayoutGrid, Table2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { AdminEventCards } from "./AdminEventCards";
import { AdminEventsTable } from "./AdminEventsTable";

type ViewMode = "card" | "table";

export function AdminEventsView() {
  const [view, setView] = useState<ViewMode>("card");

  return (
    <section className="flex flex-col gap-4">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-lg font-semibold tracking-tight">All Events</h2>
          <p className="text-sm text-muted-foreground">
            Browse, search, and click any event to inspect its bookings and
            capacity.
          </p>
        </div>

        <fieldset
          aria-label="Events layout view"
          className="inline-flex w-fit items-center gap-1 rounded-lg border border-border bg-muted/40 p-1"
        >
          <Button
            type="button"
            variant={view === "card" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("card")}
            aria-pressed={view === "card"}
          >
            <LayoutGrid className="size-3.5" />
            <span>Cards</span>
          </Button>
          <Button
            type="button"
            variant={view === "table" ? "default" : "ghost"}
            size="sm"
            onClick={() => setView("table")}
            aria-pressed={view === "table"}
          >
            <Table2 className="size-3.5" />
            <span>Table</span>
          </Button>
        </fieldset>
      </div>

      {view === "card" ? <AdminEventCards /> : <AdminEventsTable />}
    </section>
  );
}
