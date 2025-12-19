import { auth } from "auth";
import { redirect } from "next/navigation";
import Sidebar from "@/components/Sidebar";

export default async function AppLayout({ children }) {
  const session = await auth();

  if (!session) {
    redirect("/signup");
  }

  return (
    <div className="flex min-h-screen bg-[var(--primary-bg)]">
      <Sidebar session={session} />
      <div className="flex-1">{children}</div>
    </div>
  );
}
