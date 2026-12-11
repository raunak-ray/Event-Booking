import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

export default function AuthPage() {
  return (
    <div className="p-6 flex flex-col gap-4 items-start">
      <div className="flex items-center gap-3">
        <h1>Auth Page</h1>
        <ModeToggle />
      </div>
      <Button>Click Me</Button>
    </div>
  );
}
