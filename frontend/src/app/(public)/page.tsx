import { ModeToggle } from "@/components/mode-toggle";

export default function Home() {
  return (
    <div className="p-6 flex items-center gap-3">
      <h1>Hello World</h1>
      <ModeToggle />
    </div>
  );
}
