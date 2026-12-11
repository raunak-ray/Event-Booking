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
    <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-border bg-panel px-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <Ticket className="size-4" />
        <span>Ticketry</span>
      </Link>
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
                  className={buttonVariants({ variant: "outline", size: "sm" })}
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
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          ))}
        <ModeToggle />
      </nav>
    </header>
  );
}
