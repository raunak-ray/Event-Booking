"use client";

import axios from "axios";
import { Loader2 } from "lucide-react";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useDeleteEvent } from "../../hooks/useDeleteEvent";

export function DeleteEventDialog({
  event,
  open,
  onOpenChange,
  onDeleted,
}: {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDeleted?: () => void;
}) {
  const deleteEventMutation = useDeleteEvent();

  if (!event) return null;

  function handleConfirmDelete() {
    if (!event) return;

    deleteEventMutation.mutate(event.id, {
      onSuccess: (res) => {
        sileo.success({
          title: res.message || "Event deleted successfully",
          description: `${event.name} (${event.eventCode}) has been removed.`,
        });
        onOpenChange(false);
        onDeleted?.();
      },
      onError: (err) => {
        if (axios.isAxiosError<ApiErrorResponse>(err)) {
          sileo.error({
            title:
              err.response?.data?.message ||
              "Failed to delete event. Please try again.",
          });
          onOpenChange(false);
          return;
        }
        sileo.error({
          title: "Failed to delete event. Please try again.",
        });
        onOpenChange(false);
      },
    });
  }

  return (
    <AlertDialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!deleteEventMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this event?</AlertDialogTitle>
          <AlertDialogDescription>
            This will permanently delete{" "}
            <span className="font-medium text-foreground">{event.name}</span> (
            <span className="font-mono">{event.eventCode}</span>). Events with
            existing bookings cannot be deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteEventMutation.isPending}>
            Keep Event
          </AlertDialogCancel>
          <AlertDialogAction
            variant="destructive"
            onClick={handleConfirmDelete}
            disabled={deleteEventMutation.isPending}
          >
            {deleteEventMutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" />
                <span>Deleting...</span>
              </>
            ) : (
              <span>Delete Event</span>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
