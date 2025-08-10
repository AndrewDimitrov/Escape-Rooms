import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function LayoutPrivate({ children }) {
  const session = await auth();

  if (!session?.user?.id) {
    redirect("/signup");
  }

  return children;
}
