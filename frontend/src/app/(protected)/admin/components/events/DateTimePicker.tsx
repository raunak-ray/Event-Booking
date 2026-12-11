
"use client";

import { CalendarIcon, Clock } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/lib/utils";

const HOURS = Array.from({ length: 12 }, (_, idx) =>
  String(idx + 1).padStart(2, "0"),
);

const MINUTES = Array.from({ length: 12 }, (_, idx) =>
  String(idx * 5).padStart(2, "0"),
);

const PERIODS = ["AM", "PM"] as const;

const dateFormatter = new Intl.DateTimeFormat("en-IN", {
  month: "short",
  day: "numeric",
  year: "numeric",
});

function parseDateValue(value: string): Date | undefined {
  if (!value) return undefined;

  const parsed = new Date(value);

  return Number.isNaN(parsed.getTime()) ? undefined : parsed;
}

function getTimeParts(date: Date | undefined): {
  hour: string;
  minute: string;
  period: "AM" | "PM";
} {
  if (!date) {
    return { hour: "07", minute: "00", period: "PM" };
  }

  const h24 = date.getHours();
  const period: "AM" | "PM" = h24 >= 12 ? "PM" : "AM";
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;
  const roundedMin = Math.floor(date.getMinutes() / 5) * 5;

  return {
    hour: String(h12).padStart(2, "0"),
    minute: String(roundedMin).padStart(2, "0"),
    period,
  };
}

function buildCombinedDate(
  date: Date,
  hour: string,
  minute: string,
  period: "AM" | "PM",
): Date {
  const next = new Date(date);

  let hours24 = Number(hour) % 12;

  if (period === "PM") {
    hours24 += 12;
  }

  next.setHours(hours24, Number(minute), 0, 0);

  return next;
}

interface DateTimePickerProps {
  id?: string;
  value: string;
  onChange: (isoValue: string) => void;
  ariaInvalid?: boolean;
}

export function DateTimePicker({
  id,
  value,
  onChange,
  ariaInvalid,
}: DateTimePickerProps) {
  const [dateOpen, setDateOpen] = useState(false);
  const [timeOpen, setTimeOpen] = useState(false);

  const selectedDate = parseDateValue(value);
  const { hour, minute, period } = getTimeParts(selectedDate);

  function handleDateSelect(picked: Date | undefined) {
    if (!picked) {
      onChange("");
      return;
    }

    const combined = buildCombinedDate(
      picked,
      hour,
      minute,
      period,
    );

    onChange(combined.toISOString());
    setDateOpen(false);
  }

  function handleTimeChange(
    nextHour: string,
    nextMinute: string,
    nextPeriod: "AM" | "PM",
  ) {
    const baseDate = selectedDate ?? new Date();

    const combined = buildCombinedDate(
      baseDate,
      nextHour,
      nextMinute,
      nextPeriod,
    );

    onChange(combined.toISOString());
  }

  return (
    <div className="grid w-full min-w-0 grid-cols-1 gap-2 sm:grid-cols-2">
      {/* Date Picker */}
      <Popover open={dateOpen} onOpenChange={setDateOpen}>
        <PopoverTrigger
          render={
            <Button
              id={id}
              type="button"
              variant="outline"
              aria-invalid={ariaInvalid}
              className={cn(
                "h-10 w-full min-w-0 justify-start gap-2 px-3 font-normal",
                !selectedDate && "text-muted-foreground",
              )}
            />
          }
        >
          <CalendarIcon className="size-4 shrink-0 text-muted-foreground" />

          <span className="min-w-0 truncate text-left">
            {selectedDate
              ? dateFormatter.format(selectedDate)
              : "Pick a date"}
          </span>
        </PopoverTrigger>

        <PopoverContent
          align="start"
          className="w-auto max-w-[calc(100vw-2rem)] p-0"
        >
          <Calendar
            mode="single"
            selected={selectedDate}
            onSelect={handleDateSelect}
          />
        </PopoverContent>
      </Popover>

      {/* Time Picker */}
      <Popover open={timeOpen} onOpenChange={setTimeOpen}>
        <PopoverTrigger
          render={
            <Button
              type="button"
              variant="outline"
              aria-invalid={ariaInvalid}
              className={cn(
                "h-10 w-full min-w-0 justify-start gap-2 px-3 font-normal",
                !selectedDate && "text-muted-foreground",
              )}
            />
          }
        >
          <Clock className="size-4 shrink-0 text-muted-foreground" />

          <span className="min-w-0 truncate text-left tabular-nums">
            {selectedDate
              ? `${hour}:${minute} ${period}`
              : "Pick time"}
          </span>
        </PopoverTrigger>

        <PopoverContent
          align="end"
          className="w-64 max-w-[calc(100vw-2rem)] p-3"
        >
          <div className="flex flex-col gap-3">
            <p className="text-xs font-medium text-muted-foreground">
              Select time
            </p>

            <div className="grid grid-cols-3 gap-2">
              {/* Hour */}
              <Select
                value={hour}
                onValueChange={(nextHour) => {
                  if (nextHour !== null) {
                    handleTimeChange(nextHour, minute, period);
                  }
                }}
              >
                <SelectTrigger
                  aria-label="Hour"
                  className="w-full tabular-nums"
                >
                  <SelectValue>{hour}</SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {HOURS.map((h) => (
                    <SelectItem
                      key={h}
                      value={h}
                      className="tabular-nums"
                    >
                      {h}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* Minute */}
              <Select
                value={minute}
                onValueChange={(nextMinute) => {
                  if (nextMinute !== null) {
                    handleTimeChange(hour, nextMinute, period);
                  }
                }}
              >
                <SelectTrigger
                  aria-label="Minute"
                  className="w-full tabular-nums"
                >
                  <SelectValue>{minute}</SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {MINUTES.map((m) => (
                    <SelectItem
                      key={m}
                      value={m}
                      className="tabular-nums"
                    >
                      {m}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              {/* AM / PM */}
              <Select
                value={period}
                onValueChange={(nextPeriod) => {
                  if (
                    nextPeriod === "AM" ||
                    nextPeriod === "PM"
                  ) {
                    handleTimeChange(hour, minute, nextPeriod);
                  }
                }}
              >
                <SelectTrigger
                  aria-label="AM or PM"
                  className="w-full"
                >
                  <SelectValue>{period}</SelectValue>
                </SelectTrigger>

                <SelectContent>
                  {PERIODS.map((p) => (
                    <SelectItem key={p} value={p}>
                      {p}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </PopoverContent>
      </Popover>
    </div>
  );
}
