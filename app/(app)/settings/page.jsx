import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";

export const metadata = {
  title: "Team Management",
  description: "Manage your team members and invitations",
};

export default async function Settings() {
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  // Pass session data to client component
  return <SettingsClient session={session} />;
}
