"use client";

import { useTheme } from "next-themes";
import { Toaster as SileoToaster } from "sileo";

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SileoToaster
      position="bottom-right"
      theme={resolvedTheme === "dark" ? "dark" : "light"}
    />
  );
}
