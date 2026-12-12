import Navbar from "@/components/Navbar";

export default function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <Navbar />
      <main className="min-h-0 flex-1 overflow-x-hidden overflow-y-auto">
        <div className="flex min-h-full min-w-0 flex-col">{children}</div>
      </main>
    </div>
  );
}
