import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";

export default async function Settings() {
  // This runs on the server
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  // Pass session data to client component
  return <SettingsClient session={session} />;
}
