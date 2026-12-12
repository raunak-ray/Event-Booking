"use client";

import { useIsFetching, useQueryClient } from "@tanstack/react-query";
import { Plus, RefreshCw } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { Button, buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { cn } from "@/lib/utils";

function getPageTitle(pathname: string): string {
  if (pathname === "/admin/events/new") return "Create Event";
  if (pathname.startsWith("/admin/events/") && pathname.endsWith("/edit")) {
    return "Edit Event";
  }
  if (pathname.startsWith("/admin/events/") && pathname !== "/admin/events") {
    return "Bookings";
  }
  if (pathname.startsWith("/admin/events")) return "Events";
  return "Overview";
}

export function AdminHeader() {
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const isFetchingAdmin = useIsFetching({ queryKey: ["admin"] });
  const title = getPageTitle(pathname);
  const showRefresh = pathname !== "/admin/events/new";

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-3 border-b border-border px-4 sm:px-6">
      <div className="flex min-w-0 items-center gap-2 sm:gap-3">
        <SidebarTrigger />
        <Separator
          orientation="vertical"
          className="h-4 data-vertical:self-center"
        />
        <div className="flex min-w-0 items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Admin</span>
          <span className="hidden text-muted-foreground sm:inline">/</span>
          <h1 className="truncate text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
        {showRefresh && (
          <Button
            type="button"
            variant="outline"
            size="icon-sm"
            aria-label="Refresh page data"
            title="Refresh"
            disabled={isFetchingAdmin > 0}
            onClick={() =>
              queryClient.invalidateQueries({ queryKey: ["admin"] })
            }
          >
            <RefreshCw
              className={cn("size-4", isFetchingAdmin > 0 && "animate-spin")}
            />
          </Button>
        )}
        <ModeToggle />
        <Link
          href="/admin/events/new"
          className={buttonVariants({ size: "sm" })}
          aria-label="Add Event"
        >
          <Plus className="size-4" />
          <span className="hidden sm:inline">Add Event</span>
        </Link>
      </div>
    </header>
  );
}
