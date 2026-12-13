"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import axios from "axios";
import { ArrowLeft, ImagePlus, Loader2, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { sileo } from "sileo";
import type { ApiErrorResponse } from "@/api/auth.api";
import type { EventItem } from "@/api/events.api";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import {
  type CreateEventFormValues,
  createEventSchema,
} from "../../events/schemas/event.schema";
import { useCreateEvent } from "../../hooks/useCreateEvent";
import { useUpdateEvent } from "../../hooks/useUpdateEvent";
import { CategoryCombobox } from "./CategoryCombobox";
import { DateTimePicker } from "./DateTimePicker";

const MAX_IMAGE_SIZE_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
  "image/avif",
]);

const FORM_FIELDS = new Set<keyof CreateEventFormValues>([
  "eventCode",
  "name",
  "description",
  "venue",
  "category",
  "dateTime",
  "ticketPrice",
  "seatsAvailable",
]);

interface CreateEventFormProps {
  mode?: "create" | "edit";
  initialEvent?: EventItem;
}

export function CreateEventForm({
  mode = "create",
  initialEvent,
}: CreateEventFormProps) {
  const isEdit = mode === "edit" && Boolean(initialEvent);
  const router = useRouter();
  const createEventMutation = useCreateEvent();
  const updateEventMutation = useUpdateEvent();

  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [removedExistingImage, setRemovedExistingImage] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  const {
    register,
    control,
    handleSubmit,
    reset,
    setError,
    formState: { errors },
  } = useForm<CreateEventFormValues>({
    resolver: zodResolver(createEventSchema),
    defaultValues: initialEvent
      ? {
          eventCode: initialEvent.eventCode,
          name: initialEvent.name,
          description: initialEvent.description ?? "",
          venue: initialEvent.venue,
          category: initialEvent.category,
          dateTime: initialEvent.dateTime,
          ticketPrice: initialEvent.ticketPrice,
          seatsAvailable: initialEvent.seatsAvailable,
        }
      : {
          eventCode: "",
          name: "",
          description: "",
          venue: "",
          category: "concert",
          dateTime: "",
          ticketPrice: 0,
          seatsAvailable: 100,
        },
  });

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) {
        URL.revokeObjectURL(imagePreviewUrl);
      }
    };
  }, [imagePreviewUrl]);

  function handleImageChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    setImageError(null);

    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      setImageError("Only JPEG, PNG, WebP, GIF, or AVIF images are allowed.");
      e.target.value = "";
      return;
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      setImageError("Image file size cannot exceed 10MB.");
      e.target.value = "";
      return;
    }

    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }

    setImageFile(file);
    setImagePreviewUrl(URL.createObjectURL(file));
    setRemovedExistingImage(false);
  }

  function clearImage() {
    if (imagePreviewUrl) {
      URL.revokeObjectURL(imagePreviewUrl);
    }
    setImageFile(null);
    setImagePreviewUrl(null);
    setRemovedExistingImage(true);
    setImageError(null);
  }

  function handleMutationError(error: unknown, fallbackMessage: string) {
    if (axios.isAxiosError<ApiErrorResponse>(error)) {
      const resData = error.response?.data;
      if (resData?.fields) {
        for (const item of resData.fields) {
          if (FORM_FIELDS.has(item.field as keyof CreateEventFormValues)) {
            setError(item.field as keyof CreateEventFormValues, {
              message: item.message,
            });
          } else if (item.field === "image") {
            setImageError(item.message);
          }
        }
      }
      if (error.response?.status === 409) {
        setError("eventCode", {
          message:
            resData?.message || "An event with this code already exists.",
        });
      }
      sileo.error({ title: resData?.message || fallbackMessage });
      return;
    }
    sileo.error({ title: fallbackMessage });
  }

  function handleGoBack() {
    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
      return;
    }
    router.push("/admin/events");
  }

  function onSubmit(values: CreateEventFormValues) {
    const basePayload = {
      eventCode: values.eventCode.trim().toUpperCase(),
      name: values.name.trim(),
      description: values.description?.trim() ?? "",
      venue: values.venue.trim(),
      category: values.category,
      dateTime: new Date(values.dateTime).toISOString(),
      ticketPrice: values.ticketPrice,
      seatsAvailable: values.seatsAvailable,
      image: imageFile,
    };

    if (isEdit && initialEvent) {
      updateEventMutation.mutate(
        {
          id: initialEvent.id,
          payload: {
            ...basePayload,
            imageUrl: removedExistingImage && !imageFile ? null : undefined,
          },
        },
        {
          onSuccess: (res) => {
            sileo.success({
              title: res.message || "Event updated successfully",
            });
            handleGoBack();
          },
          onError: (error) =>
            handleMutationError(error, "Failed to update event"),
        },
      );
      return;
    }

    createEventMutation.mutate(
      {
        ...basePayload,
        description: basePayload.description || undefined,
      },
      {
        onSuccess: (res) => {
          reset();
          clearImage();
          sileo.success({
            title: res.message || "Event created successfully",
          });
          router.push("/admin/events");
          router.refresh();
        },
        onError: (error) =>
          handleMutationError(error, "Failed to create event"),
      },
    );
  }

  const isSubmitting =
    createEventMutation.isPending || updateEventMutation.isPending;
  const activePreviewUrl =
    imagePreviewUrl ??
    (!removedExistingImage ? (initialEvent?.imageUrl ?? null) : null);

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={handleGoBack}
        >
          <ArrowLeft className="size-3.5" />
          <span>{isEdit ? "Back" : "Back to Events"}</span>
        </Button>
      </div>

      <Card className="rounded-xl py-6 shadow-sm">
        <CardHeader className="px-6 pb-2">
          <CardTitle className="text-xl font-semibold tracking-tight">
            {isEdit ? "Edit Event" : "Create Event"}
          </CardTitle>
          <CardDescription>
            {isEdit
              ? "Update event details, schedule, ticket price, seat availability, or cover image."
              : "Publish a new ticketed event with schedule, venue, pricing, and seat capacity."}
          </CardDescription>
        </CardHeader>

        <CardContent className="px-6">
          <form
            onSubmit={handleSubmit(onSubmit)}
            className="flex flex-col gap-5"
            noValidate
          >
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-code">Event Code</Label>
                <Input
                  id="event-code"
                  placeholder="CON-2026-13"
                  className="font-mono uppercase"
                  aria-invalid={Boolean(errors.eventCode)}
                  {...register("eventCode")}
                />
                {errors.eventCode && (
                  <p className="text-xs text-destructive">
                    {errors.eventCode.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-category">Category</Label>
                <Controller
                  name="category"
                  control={control}
                  render={({ field }) => (
                    <CategoryCombobox
                      id="event-category"
                      value={field.value}
                      onChange={field.onChange}
                      ariaInvalid={Boolean(errors.category)}
                    />
                  )}
                />
                {errors.category && (
                  <p className="text-xs text-destructive">
                    {errors.category.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="event-name">Event Name</Label>
              <Input
                id="event-name"
                placeholder="Blue Note Late Jazz Quartet"
                aria-invalid={Boolean(errors.name)}
                {...register("name")}
              />
              {errors.name && (
                <p className="text-xs text-destructive">
                  {errors.name.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="event-venue">Venue</Label>
              <Input
                id="event-venue"
                placeholder="Royal Opera House, Mumbai"
                aria-invalid={Boolean(errors.venue)}
                {...register("venue")}
              />
              {errors.venue && (
                <p className="text-xs text-destructive">
                  {errors.venue.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="event-datetime">Date &amp; Time</Label>
              <Controller
                name="dateTime"
                control={control}
                render={({ field }) => (
                  <DateTimePicker
                    id="event-datetime"
                    value={field.value}
                    onChange={field.onChange}
                    ariaInvalid={Boolean(errors.dateTime)}
                  />
                )}
              />
              {errors.dateTime && (
                <p className="text-xs text-destructive">
                  {errors.dateTime.message}
                </p>
              )}
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-price">Ticket Price (INR)</Label>
                <Input
                  id="event-price"
                  type="number"
                  min={0}
                  step="0.01"
                  aria-invalid={Boolean(errors.ticketPrice)}
                  {...register("ticketPrice", { valueAsNumber: true })}
                />
                {errors.ticketPrice && (
                  <p className="text-xs text-destructive">
                    {errors.ticketPrice.message}
                  </p>
                )}
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="event-seats">
                  {isEdit ? "Seats Available" : "Total Seats"}
                </Label>
                <Input
                  id="event-seats"
                  type="number"
                  min={0}
                  step={1}
                  aria-invalid={Boolean(errors.seatsAvailable)}
                  {...register("seatsAvailable", { valueAsNumber: true })}
                />
                {errors.seatsAvailable && (
                  <p className="text-xs text-destructive">
                    {errors.seatsAvailable.message}
                  </p>
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <Label htmlFor="event-description">
                Description{" "}
                <span className="font-normal text-muted-foreground">
                  (optional)
                </span>
              </Label>
              <Textarea
                id="event-description"
                rows={4}
                placeholder="Share agenda highlights, lineup, or entry notes..."
                aria-invalid={Boolean(errors.description)}
                {...register("description")}
              />
              {errors.description && (
                <p className="text-xs text-destructive">
                  {errors.description.message}
                </p>
              )}
            </div>

            <div className="flex flex-col gap-2">
              <Label htmlFor="event-image">
                Cover Image{" "}
                <span className="font-normal text-muted-foreground">
                  (optional, max 10MB)
                </span>
              </Label>

              {activePreviewUrl ? (
                <div className="relative overflow-hidden rounded-xl border border-border bg-muted">
                  {/* biome-ignore lint/performance/noImgElement: Local object URL or proxied Express /uploads preview */}
                  <img
                    src={activePreviewUrl}
                    alt="Selected event cover preview"
                    className="aspect-16/9 max-h-56 w-full object-cover"
                  />
                  <Button
                    type="button"
                    variant="secondary"
                    size="icon-sm"
                    onClick={clearImage}
                    aria-label="Remove selected image"
                    className="absolute top-2 right-2 shadow-sm"
                  >
                    <X className="size-4" />
                  </Button>
                </div>
              ) : (
                <label
                  htmlFor="event-image"
                  className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-border bg-muted/30 px-4 py-6 text-center transition-colors hover:bg-muted/50"
                >
                  <ImagePlus className="size-5 text-muted-foreground" />
                  <div className="text-xs text-muted-foreground">
                    <span className="font-medium text-foreground">
                      Click to upload
                    </span>{" "}
                    JPEG, PNG, WebP, GIF, or AVIF
                  </div>
                </label>
              )}

              <input
                id="event-image"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                onChange={handleImageChange}
                className="sr-only"
              />
              {imageError && (
                <p className="text-xs text-destructive">{imageError}</p>
              )}
            </div>

            <div className="flex flex-col-reverse justify-end gap-2 border-t border-border pt-4 sm:flex-row">
              <Button type="button" variant="outline" onClick={handleGoBack}>
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting && <Loader2 className="size-4 animate-spin" />}
                <span>{isEdit ? "Save Changes" : "Create Event"}</span>
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

export function CreateEventFormSkeleton() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <Skeleton className="h-8 w-32" />
      <Card className="rounded-xl py-6 shadow-sm">
        <CardHeader className="px-6 pb-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </CardHeader>
        <CardContent className="flex flex-col gap-5 px-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <Skeleton className="h-14 w-full" />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Skeleton className="h-14 w-full" />
            <Skeleton className="h-14 w-full" />
          </div>
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-28 w-full" />
        </CardContent>
      </Card>
    </div>
  );
}
