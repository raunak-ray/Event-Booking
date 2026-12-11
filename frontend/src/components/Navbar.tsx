import { Ticket } from "lucide-react";
import Link from "next/link";
import { ModeToggle } from "./mode-toggle";

export default function Navbar() {
  return (
    <header className="flex h-14 w-full shrink-0 items-center justify-between border-b border-border bg-panel px-4 sm:px-6">
      <Link href="/" className="flex items-center gap-2 font-semibold">
        <Ticket className="size-4" />
        <span>Ticketry</span>
      </Link>
      <nav className="flex items-center gap-4">
        <Link
          href="/auth"
          className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          Sign in
        </Link>
        <ModeToggle />
      </nav>
    </header>
  );
}
