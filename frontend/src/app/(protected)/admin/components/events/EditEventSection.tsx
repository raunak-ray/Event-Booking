"use client";

import axios from "axios";
import { ArrowLeft, RefreshCw } from "lucide-react";
import Link from "next/link";
import type { ApiErrorResponse } from "@/api/auth.api";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useAdminEventByCode } from "../../hooks/useAdminEventByCode";
import { CreateEventForm, CreateEventFormSkeleton } from "./CreateEventForm";

function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    return error.response?.data?.message || "Failed to load event.";
  }
  return "Failed to load event.";
}

export function EditEventSection({ eventCode }: { eventCode: string }) {
  const { event, isPending, isError, error, refetch, isFetching } =
    useAdminEventByCode(eventCode);

  if (!event && isPending) {
    return <CreateEventFormSkeleton />;
  }

  if (isError && !event) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div>
          <Link
            href="/admin/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Events</span>
          </Link>
        </div>

        <Card>
          <CardContent className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-center">
            <div>
              <p className="text-sm font-medium text-destructive">
                Could not load event for editing
              </p>
              <p className="text-xs text-muted-foreground">
                {getErrorMessage(error)}
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => refetch()}
              disabled={isFetching}
            >
              <RefreshCw className="size-3.5" />
              <span>Retry</span>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!event) {
    return (
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
        <div>
          <Link
            href="/admin/events"
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <ArrowLeft className="size-3.5" />
            <span>Back to Events</span>
          </Link>
        </div>

        <Card>
          <CardContent className="py-10 text-center text-sm text-muted-foreground">
            Event <span className="font-mono">{eventCode}</span> was not found.
          </CardContent>
        </Card>
      </div>
    );
  }

  return <CreateEventForm key={event.id} mode="edit" initialEvent={event} />;
}
