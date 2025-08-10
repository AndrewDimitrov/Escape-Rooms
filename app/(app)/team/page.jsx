import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import TeamManagementClient from "./components/TeamManagementClient";

export const metadata = {
  title: "Team Management | Escape Room Builder",
  description: "Manage your team members and invitations",
};

export default async function UsersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="grid gap-4">
        <TeamManagementClient userId={session.user.id} />
      </div>
    </div>
  );
}
