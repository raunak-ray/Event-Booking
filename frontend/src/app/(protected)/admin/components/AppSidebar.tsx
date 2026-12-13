"use client";

import {
  CalendarDays,
  LayoutDashboard,
  LogOut,
  Plus,
  Ticket,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { sileo } from "sileo";
import { useLogout } from "@/app/auth/hooks/useLogout";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";

const DASHBOARD_ITEMS = [
  {
    title: "Overview",
    url: "/admin",
    icon: LayoutDashboard,
  },
  {
    title: "Events",
    url: "/admin/events",
    icon: CalendarDays,
  },
] as const;

export function AppSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const logoutMutation = useLogout();
  const isNewEvent = pathname === "/admin/events/new";

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        sileo.success({ title: "Signed out" });
        router.push("/auth");
        router.refresh();
      },
      onError: (error) => {
        sileo.error({
          title: error.response?.data?.message || "Failed to sign out",
        });
      },
    });
  }

  return (
    <Sidebar variant="inset">
      <SidebarHeader className="gap-3 p-3">
        <SidebarMenu className="gap-2.5">
          <SidebarMenuItem>
            <SidebarMenuButton
              size="lg"
              className="rounded-xl"
              render={<Link href="/admin" />}
            >
              <div className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
                <Ticket className="size-4" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-semibold">Ticketry</span>
                <Badge variant="secondary">Admin</Badge>
              </div>
            </SidebarMenuButton>
          </SidebarMenuItem>

          <SidebarMenuItem>
            <SidebarMenuButton
              isActive={isNewEvent}
              className="h-9 rounded-lg bg-primary px-3 font-medium text-primary-foreground shadow-xs hover:bg-primary/90 hover:text-primary-foreground data-active:bg-primary/90 data-active:text-primary-foreground"
              render={<Link href="/admin/events/new" />}
            >
              <Plus />
              <span>Add Event</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarHeader>

      <SidebarContent className="gap-2 px-1">
        <SidebarGroup className="gap-1.5">
          <SidebarGroupLabel>Dashboard</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu className="gap-1.5">
              {DASHBOARD_ITEMS.map((item) => {
                const isActive =
                  item.url === "/admin"
                    ? pathname === "/admin"
                    : pathname.startsWith(item.url) && !isNewEvent;

                return (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      isActive={isActive}
                      className="h-9 rounded-lg px-3"
                      render={<Link href={item.url} />}
                    >
                      <item.icon />
                      <span>{item.title}</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                );
              })}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <SidebarMenu className="gap-1">
          <SidebarMenuItem>
            <SidebarMenuButton
              type="button"
              onClick={handleLogout}
              disabled={logoutMutation.isPending}
              className="h-9 rounded-lg px-3 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <LogOut />
              <span>Logout</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}
