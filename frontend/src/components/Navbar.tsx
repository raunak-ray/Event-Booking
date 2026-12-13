"use client";

import { LogOut, Ticket } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { Suspense } from "react";
import { sileo } from "sileo";
import { useLogout } from "@/app/auth/hooks/useLogout";
import { useMe } from "@/app/auth/hooks/useMe";
import { ModeToggle } from "./mode-toggle";
import { Button, buttonVariants } from "./ui/button";

function NavbarLinks({
  isAuthenticated,
  isAdmin,
}: {
  isAuthenticated: boolean;
  isAdmin: boolean;
}) {
  const pathname = usePathname();

  return (
    <div className="hidden items-center gap-5 sm:flex">
      <Link
        href="/"
        className={
          pathname === "/"
            ? "text-sm font-medium text-primary transition-colors"
            : "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        }
      >
        Events
      </Link>
      {isAuthenticated && !isAdmin && (
        <Link
          href="/my-bookings"
          className={
            pathname === "/my-bookings"
              ? "text-sm font-medium text-primary transition-colors"
              : "text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
          }
        >
          My Bookings
        </Link>
      )}
      {isAdmin && (
        <Link
          href="/admin"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Admin
        </Link>
      )}
    </div>
  );
}

export default function Navbar() {
  const router = useRouter();
  const { data: user, isPending } = useMe();
  const logoutMutation = useLogout();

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
    <header className="w-full shrink-0 border-b border-border bg-panel">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2 font-semibold">
            <span className="inline-flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Ticket className="size-4" />
            </span>
            <span>Ticketry</span>
          </Link>
          <Suspense
            fallback={
              <div className="hidden items-center gap-5 sm:flex">
                <Link
                  href="/"
                  className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
                >
                  Events
                </Link>
              </div>
            }
          >
            <NavbarLinks
              isAuthenticated={Boolean(user)}
              isAdmin={user?.role === "admin"}
            />
          </Suspense>
        </div>
        <nav className="flex items-center gap-3">
          {!isPending &&
            (user ? (
              <>
                <span className="hidden text-sm text-muted-foreground sm:inline">
                  {user.name}
                </span>
                <Link
                  href="/my-bookings"
                  className={buttonVariants({
                    variant: "outline",
                    size: "sm",
                    className: "sm:hidden",
                  })}
                >
                  My Bookings
                </Link>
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
                  <span className="hidden md:block">Logout</span>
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
