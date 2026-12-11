"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { ModeToggle } from "@/components/mode-toggle";
import { buttonVariants } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { SidebarTrigger } from "@/components/ui/sidebar";

function getPageTitle(pathname: string): string {
  if (pathname === "/admin/events/new") return "Create Event";
  if (pathname.startsWith("/admin/events/") && pathname.endsWith("/edit")) {
    return "Edit Event";
  }
  if (pathname.startsWith("/admin/events")) return "Events";
  return "Overview";
}

export function AdminHeader() {
  const pathname = usePathname();
  const title = getPageTitle(pathname);

  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-border px-4 sm:px-6">
      <div className="flex items-center gap-3">
        <SidebarTrigger />
        <Separator
          orientation="vertical"
          className="h-4 data-vertical:self-center"
        />
        <div className="flex items-center gap-2 text-sm">
          <span className="hidden text-muted-foreground sm:inline">Admin</span>
          <span className="hidden text-muted-foreground sm:inline">/</span>
          <h1 className="text-base font-semibold tracking-tight sm:text-lg">
            {title}
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <ModeToggle />
        <Link
          href="/admin/events/new"
          className={buttonVariants({ size: "sm" })}
        >
          <Plus className="size-4" />
          <span>Add Event</span>
        </Link>
      </div>
    </header>
  );
}
