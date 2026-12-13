"use client";

import { useTheme } from "next-themes";
import { Toaster as SileoToaster } from "sileo";

export function Toaster() {
  const { resolvedTheme } = useTheme();

  return (
    <SileoToaster
      position="top-center"
      theme={resolvedTheme === "dark" ? "light" : "dark"}
    />
  );
}
