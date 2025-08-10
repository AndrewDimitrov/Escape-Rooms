import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function UsersLayout({ children }) {
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  return (
      <main className="overflow-y-auto">
        <div className="container mx-auto px-4 py-8">{children}</div>
      </main>
  );
}
