import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import SettingsClient from "./SettingsClient";
import connectMongo from "@/lib/mongoose";
import Project from "@/models/Project";

export const metadata = {
  title: "Settings",
  description: "Customize your preferences and manage account settings.",
};

export default async function Settings() {
  const session = await auth();

  if (!session?.user) {
    redirect("/signup");
  }

  // Fetch user's project
  await connectMongo();
  const project = await Project.findOne({
    "members.user": session.user.id,
  }).lean();

  // Pass session data and projectId to client component
  return (
    <SettingsClient
      session={session}
      projectId={project?._id?.toString() || null}
    />
  );
}
