import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import connectMongo from "@/lib/mongoose";
import User from "@/models/User";
import OnboardingClient from "./OnboardingClient";

export const metadata = {
  title: "Onboarding",
  description:
    "Set up your project.",
};

async function getUser() {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signup");
  }

  await connectMongo();
  const user = await User.findById(session.user.id);

  if (!user) {
    redirect("/signup");
  }

  // Convert Mongoose document to plain object
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    image: user.image,
    hasAccess: user.hasAccess,
    onboardingCompleted: user.onboardingCompleted,
  };
}

export default async function OnboardingPage() {
  const user = await getUser();
  return <OnboardingClient user={user} />;
}
