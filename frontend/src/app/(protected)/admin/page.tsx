import { ModeToggle } from "@/components/mode-toggle";

export default function AdminPage() {
  return (
    <div className="p-6 flex items-center gap-3">
      <h1>Admin Page</h1>
      <ModeToggle />
    </div>
  );
}
