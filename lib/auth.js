import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,

  callbacks: {
    async redirect({ url, baseUrl }) {
      try {
        const fullUrl = new URL(url, baseUrl); // handle relative URLs
        const callbackUrl = fullUrl.searchParams.get("callbackUrl");

        // If callbackUrl exists and contains /invite/, use it
        if (callbackUrl && callbackUrl.includes("/invite/")) {
          return callbackUrl.startsWith("http")
            ? callbackUrl
            : `${baseUrl}${callbackUrl}`;
        }
      } catch (e) {
        console.error("Error parsing redirect URL:", e);
      }

      // Also check if the raw URL contains /invite/
      if (url.includes("/invite/")) {
        return url.startsWith("http") ? url : `${baseUrl}${url}`;
      }

      return `${baseUrl}/dashboard`;
    },
  },

  pages: {
    // Optional: shown if user is first-time created in DB
    newUser: "/onboarding",

    // Optional error handling page
    error: "/auth/error",

    // Custom sign in page
    signIn: "/signup",
  },
};

export const { auth, handlers } = NextAuth(authOptions);
export default NextAuth(authOptions);
