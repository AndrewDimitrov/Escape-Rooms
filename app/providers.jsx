import { SessionProvider } from "next-auth/react";
import { auth } from "auth";

export function Providers({ children }) {
  const session = auth();

  return (
    <SessionProvider refetchOnWindowFocus={false}>{children}</SessionProvider>
  );
}
