import { Suspense } from "react";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { AdminHeader } from "./components/AdminHeader";
import { AppSidebar } from "./components/AppSidebar";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider className="h-full min-h-0! overflow-hidden">
      <Suspense fallback={<div className="hidden w-64 shrink-0 md:block" />}>
        <AppSidebar />
      </Suspense>
      <SidebarInset className="min-h-0 overflow-hidden md:border md:border-border md:peer-data-[variant=inset]:rounded-2xl">
        <Suspense
          fallback={<div className="h-16 shrink-0 border-b border-border" />}
        >
          <AdminHeader />
        </Suspense>
        <div className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
          <div className="flex min-h-full min-w-0 flex-col justify-between gap-6 p-4 sm:p-6">
            <div className="min-w-0">{children}</div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
