import Sidebar from "@/components/Sidebar";

export default function AppLayout({ children }) {
  return (
    <div className="flex min-h-screen bg-[var(--primary-bg)]">
      <Sidebar />
      <div className="flex-1">{children}</div>
    </div>
  );
}
