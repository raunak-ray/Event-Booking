import { cn } from "@/lib/utils";

/**
 * Ticket perforation with two edge cutouts.
 *
 * The cutouts are full circles filled with the page background, so only the
 * half inside the ticket is visible. No stroke/border is drawn, which makes
 * them read as real cut-outs instead of outlined circles.
 */
export function TicketCutout({
  className,
  cutoutClassName = "fill-background",
}: {
  className?: string;
  cutoutClassName?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn("relative -mx-2.5 flex items-center", className)}
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={cn("size-5 shrink-0", cutoutClassName)}
        focusable="false"
      >
        <circle cx="10" cy="10" r="10" />
      </svg>
      <span className="h-px flex-1 border-t border-dashed border-border" />
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={cn("size-5 shrink-0", cutoutClassName)}
        focusable="false"
      >
        <circle cx="10" cy="10" r="10" />
      </svg>
    </div>
  );
}

/**
 * Vertical ticket perforation with top and bottom circular cutouts for
 * horizontal/sideways ticket cards.
 */
export function VerticalTicketCutout({
  className,
  cutoutClassName = "fill-background",
}: {
  className?: string;
  cutoutClassName?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "relative -my-2.5 hidden flex-col items-center sm:flex",
        className,
      )}
    >
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={cn("size-5 shrink-0", cutoutClassName)}
        focusable="false"
      >
        <circle cx="10" cy="10" r="10" />
      </svg>
      <span className="w-px flex-1 border-l border-dashed border-border" />
      <svg
        viewBox="0 0 20 20"
        aria-hidden="true"
        className={cn("size-5 shrink-0", cutoutClassName)}
        focusable="false"
      >
        <circle cx="10" cy="10" r="10" />
      </svg>
    </div>
  );
}
