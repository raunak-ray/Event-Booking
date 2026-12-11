import { ModeToggle } from "./mode-toggle";

export default function Navbar() {
  return (
    <header className="h-15 w-full p-4 bg-secondary flex items-center justify-between">
      <nav>Navbar</nav>
      <ModeToggle />
    </header>
  );
}
