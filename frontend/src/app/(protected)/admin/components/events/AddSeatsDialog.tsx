"use client";

import axios from "axios";
import { ArrowRight, Loader2, Minus, Plus, Users } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAddSeats } from "../../hooks/useAddSeats";

const SEAT_PRESETS = [10, 25, 50, 100] as const;
const DEFAULT_SEATS_ADD = 25;

export function AddSeatsDialog({
  event,
  open,
  onOpenChange,
}: {
  event: EventItem | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  const [seatsInput, setSeatsInput] = useState(String(DEFAULT_SEATS_ADD));
  const addSeatsMutation = useAddSeats();

  useEffect(() => {
    if (open) {
      setSeatsInput(String(DEFAULT_SEATS_ADD));
    }
  }, [open]);

  if (!event) return null;

  const parsedSeats = Number.parseInt(seatsInput, 10);
  const isValid =
    /^\d+$/.test(seatsInput.trim()) &&
    Number.isInteger(parsedSeats) &&
    parsedSeats >= 1;
  const previewAdd = isValid ? parsedSeats : 0;

  function stepSeats(delta: number) {
    const base =
      Number.isFinite(parsedSeats) && parsedSeats >= 1 ? parsedSeats : 1;
    const next = Math.max(1, base + delta);
    setSeatsInput(String(next));
  }

  function handleInputChange(raw: string) {
    const digitsOnly = raw.replace(/[^0-9]/g, "");
    setSeatsInput(digitsOnly);
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (!event || !isValid) return;

    addSeatsMutation.mutate(
      { id: event.id, seats: parsedSeats },
      {
        onSuccess: (res) => {
          sileo.success({
            title: res.message || `${parsedSeats} seats added`,
            description: `${event.name} now has ${res.data.event.seatsAvailable} available seats.`,
          });
          onOpenChange(false);
        },
        onError: (err) => {
          if (axios.isAxiosError<ApiErrorResponse>(err)) {
            sileo.error({
              title:
                err.response?.data?.message || "Failed to add seats to event.",
            });
            return;
          }
          sileo.error({ title: "Failed to add seats to event." });
        },
      },
    );
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!addSeatsMutation.isPending) {
          onOpenChange(nextOpen);
        }
      }}
    >
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex flex-wrap items-center gap-2 pr-8">
            <DialogTitle>Add Event Seats</DialogTitle>
            <Badge variant="secondary" className="font-mono text-xs">
              {event.eventCode}
            </Badge>
          </div>
          <DialogDescription>
            Increase capacity and available seats for{" "}
            <span className="font-medium text-foreground">{event.name}</span>.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="flex min-w-0 flex-col gap-5">
          {/* Live Capacity Summary */}
          <div className="flex flex-col gap-3 rounded-lg border border-border bg-muted/40 p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <span className="block text-xs text-muted-foreground">
                Current Available
              </span>
              <span className="mt-0.5 block font-mono text-sm font-semibold tabular-nums">
                {event.seatsAvailable} / {event.totalSeats}
              </span>
            </div>

            <ArrowRight className="size-4 shrink-0 rotate-90 self-start text-muted-foreground sm:rotate-0 sm:self-center" />

            <div className="min-w-0 sm:text-right">
              <span className="block text-xs text-muted-foreground">
                Updated Capacity
              </span>
              <div className="mt-0.5 flex flex-wrap items-center gap-1.5 sm:justify-end">
                <span className="font-mono text-sm font-semibold tabular-nums text-foreground">
                  {event.seatsAvailable + previewAdd} /{" "}
                  {event.totalSeats + previewAdd}
                </span>
                {previewAdd > 0 && (
                  <Badge
                    variant="secondary"
                    className="font-mono text-xs text-success"
                  >
                    +{previewAdd}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          {/* Preset Quick Select */}
          <div className="flex flex-col gap-2">
            <Label className="text-xs font-medium text-muted-foreground">
              Quick Presets
            </Label>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {SEAT_PRESETS.map((preset) => (
                <Button
                  key={preset}
                  type="button"
                  variant={
                    isValid && parsedSeats === preset ? "default" : "outline"
                  }
                  size="sm"
                  disabled={addSeatsMutation.isPending}
                  onClick={() => setSeatsInput(String(preset))}
                  className="font-mono tabular-nums"
                >
                  +{preset}
                </Button>
              ))}
            </div>
          </div>

          {/* Stepper + Custom Numeric Input */}
          <div className="flex flex-col gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Label htmlFor="add-seats-custom" className="text-xs">
                Seats to add (stepper or custom)
              </Label>
              <span className="inline-flex items-center gap-1 text-xs text-muted-foreground">
                <Users className="size-3" />
                <span>Min 1 seat</span>
              </span>
            </div>

            <div className="flex items-center gap-2 rounded-lg border border-border bg-muted/25 p-1.5">
              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Decrease seats to add"
                disabled={addSeatsMutation.isPending || parsedSeats <= 1}
                onClick={() => stepSeats(-1)}
              >
                <Minus className="size-3.5" />
              </Button>

              <Input
                id="add-seats-custom"
                type="text"
                inputMode="numeric"
                pattern="[0-9]*"
                aria-label="Custom seats to add"
                value={seatsInput}
                onChange={(e) => handleInputChange(e.target.value)}
                disabled={addSeatsMutation.isPending}
                placeholder="0"
                className="h-8 min-w-0 flex-1 border-0 bg-transparent text-center font-mono text-base font-semibold shadow-none focus-visible:ring-0 tabular-nums dark:bg-transparent"
              />

              <Button
                type="button"
                variant="outline"
                size="icon-sm"
                aria-label="Increase seats to add"
                disabled={addSeatsMutation.isPending}
                onClick={() => stepSeats(1)}
              >
                <Plus className="size-3.5" />
              </Button>
            </div>

            {!isValid && (
              <p className="text-xs text-destructive">
                Enter a whole number of at least 1 seat.
              </p>
            )}
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              disabled={addSeatsMutation.isPending}
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={!isValid || addSeatsMutation.isPending}
            >
              {addSeatsMutation.isPending ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  <span>Adding seats...</span>
                </>
              ) : (
                <span>Add {previewAdd > 0 ? previewAdd : ""} Seats</span>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
