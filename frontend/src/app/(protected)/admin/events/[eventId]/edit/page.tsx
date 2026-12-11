import { notFound } from "next/navigation";
import { Suspense } from "react";
import { decodeEventCode } from "@/lib/event-id";
import { CreateEventFormSkeleton } from "../../../components/events/CreateEventForm";
import { EditEventSection } from "../../../components/events/EditEventSection";

async function ResolvedEditEvent({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  const { eventId } = await params;
  const decodedCode = decodeEventCode(eventId);

  if (!decodedCode) {
    notFound();
  }

  return <EditEventSection eventCode={decodedCode} />;
}

export default function AdminEditEventPage({
  params,
}: {
  params: Promise<{ eventId: string }>;
}) {
  return (
    <Suspense fallback={<CreateEventFormSkeleton />}>
      <ResolvedEditEvent params={params} />
    </Suspense>
  );
}
