import { notFound } from "next/navigation";
import { Suspense } from "react";
import { decodeEventCode } from "@/lib/event-id";
import {
  EventBookingsDetailSection,
  EventBookingsDetailSkeleton,
} from "../../components/bookings/EventBookingsDetailSection";

async function ResolvedEventBookings({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const decodedCode = decodeEventCode(eventId);

  if (!decodedCode) {
    notFound();
  }

  return <EventBookingsDetailSection eventCode={decodedCode} />;
}

export default function AdminEventBookingsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<EventBookingsDetailSkeleton />}>
      <ResolvedEventBookings params={params} />
    </Suspense>
  );
}
