import { Suspense } from "react";
import { MyBookingsView } from "./components/MyBookingsView";

export default function MyBookingsPage() {
  return (
    <Suspense fallback={null}>
      <MyBookingsView />
    </Suspense>
  );
}
