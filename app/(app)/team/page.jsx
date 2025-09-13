import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import TeamManagementClient from "./components/TeamManagementClient";

export const metadata = {
  title: "Settings",
  description: "Customize your preferences and manage account settings.",
};
export default async function UsersPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  return <TeamManagementClient userId={session.user.id} />;
}
