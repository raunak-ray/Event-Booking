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
      <AppSidebar />
      <SidebarInset className="min-h-0 overflow-hidden md:border md:border-border">
        <AdminHeader />
        <div className="min-h-0 flex-1 overflow-y-auto">
          <div className="flex min-h-full flex-col justify-between gap-6 p-4 sm:p-6">
            <div>{children}</div>
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
