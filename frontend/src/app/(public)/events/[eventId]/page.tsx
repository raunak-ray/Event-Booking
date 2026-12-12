import { notFound } from "next/navigation";
import { Suspense } from "react";
import { decodeEventCode } from "@/lib/event-id";
import {
  EventDetailsSkeleton,
  EventDetailsView,
} from "./components/EventDetailsView";

async function ResolvedEventDetails({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const decodedCode = decodeEventCode(eventId);

  if (!decodedCode) {
    notFound();
  }

  return <EventDetailsView eventCode={decodedCode} />;
}

export default function PublicEventDetailsPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<EventDetailsSkeleton />}>
      <ResolvedEventDetails params={params} />
    </Suspense>
  );
}
