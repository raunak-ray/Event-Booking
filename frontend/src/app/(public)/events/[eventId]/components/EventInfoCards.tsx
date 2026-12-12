import { Calendar, CheckCircle2, Clock, MapPin } from "lucide-react";
import type { EventItem } from "@/api/events.api";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  weekday: "short",
  month: "short",
  day: "numeric",
  year: "numeric",
});

const timeFormatter = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric",
  minute: "2-digit",
});

const PASS_HIGHLIGHTS = [
  "Instant digital pass issued upon booking",
  "Unique Ticketry booking code for check-in",
  "Book up to 10 tickets per transaction",
  "Cancel anytime before the event starts",
];

export function EventInfoCards({ event }: { event: EventItem }) {
  const eventDate = new Date(event.dateTime);
  const paragraphs = event.description?.trim()
    ? event.description
        .trim()
        .split(/\n+/)
        .filter((line) => line.trim().length > 0)
    : [
        "Join us for this curated Ticketry live event. Every confirmed booking issues an instant digital pass with verifiable seat allocation.",
      ];

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardContent className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
              <Calendar className="size-4 text-primary" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Date &amp; Time
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground">
                {dateFormatter.format(eventDate)}
              </p>
              <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground">
                <Clock className="size-3 shrink-0" />
                <span>{timeFormatter.format(eventDate)}</span>
              </p>
            </div>
          </div>

          <div className="flex min-w-0 items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border bg-muted/60">
              <MapPin className="size-4 text-primary" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-medium text-muted-foreground">
                Venue Location
              </p>
              <p className="mt-0.5 text-sm font-medium text-foreground wrap-break-word">
                {event.venue}
              </p>
              <p className="mt-0.5 text-xs text-muted-foreground">
                Digital booking reference verified at entry
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>About this event</CardTitle>
          <CardDescription>
            Overview, entry guidelines, and pass inclusions.
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          {paragraphs.map((paragraph, index) => (
            <p
              // biome-ignore lint/suspicious/noArrayIndexKey: Static description paragraphs from event record
              key={index}
              className="text-sm leading-relaxed text-muted-foreground"
            >
              {paragraph}
            </p>
          ))}

          <div className="mt-2 border-t border-border pt-4">
            <p className="mb-3 text-xs font-medium tracking-wide text-muted-foreground uppercase">
              Pass Highlights
            </p>
            <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {PASS_HIGHLIGHTS.map((item) => (
                <li
                  key={item}
                  className="flex items-center gap-2 text-sm text-foreground"
                >
                  <CheckCircle2 className="size-4 shrink-0 text-success" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
