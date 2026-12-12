"use client";

import { LogOut, Ticket } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useLogout } from "@/app/auth/hooks/useLogout";
import { useMe } from "@/app/auth/hooks/useMe";
import { ModeToggle } from "./mode-toggle";
import { Button, buttonVariants } from "./ui/button";

export default function Navbar() {
  const router = useRouter();
  const { data: user, isPending } = useMe();
  const logoutMutation = useLogout();

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSuccess: () => {
        toast.success("Signed out");
        router.push("/auth");
        router.refresh();
      },
      onError: (error) => {
        toast.error(error.response?.data?.message || "Failed to sign out");
      },
    });
  }

  return (
    <header className="w-full shrink-0 border-b border-border bg-panel">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Ticket className="size-4" />
            </span>
            <span>Ticketry</span>
          </Link>
          <div className="hidden items-center gap-5 sm:flex">
            <Link
              href="/"
              className="text-sm font-medium text-foreground transition-colors hover:text-primary"
            >
              Events
            </Link>
            {user?.role === "admin" && (
              <Link
                href="/admin"
                className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                Admin
              </Link>
            )}
          </div>
        </div>
        <nav className="flex items-center gap-3">
          {!isPending &&
            (user ? (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  {user.name}
                </span>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "sm:hidden",
                    })}
                  >
                    Admin
                  </Link>
                )}
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleLogout}
                  disabled={logoutMutation.isPending}
                >
                  <LogOut className="size-3.5" />
                  <span>Logout</span>
                </Button>
              </>
            ) : (
              <Link
                href="/auth"
                className={buttonVariants({ variant: "outline", size: "sm" })}
              >
                Sign in
              </Link>
            ))}
          <ModeToggle />
        </nav>
      </div>
    </header>
  );
}
