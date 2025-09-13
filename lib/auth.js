import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    Resend({
      apiKey: process.env.RESEND_KEY,
      from: "no-reply@resend.escapesaas.com",
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,

  callbacks: {
    async redirect({ url, baseUrl }) {
      try {
        const fullUrl = new URL(url, baseUrl);
        const callbackUrl = fullUrl.searchParams.get("callbackUrl");

        // Priority 1: Handle invite links in callbackUrl
        if (callbackUrl && callbackUrl.includes("/invite/")) {
          const decodedCallback = decodeURIComponent(callbackUrl);
          return decodedCallback.startsWith("http")
            ? decodedCallback
            : `${baseUrl}${decodedCallback}`;
        }

        // Priority 2: Handle direct invite links
        if (url.includes("/invite/")) {
          return url.startsWith("http") ? url : `${baseUrl}${url}`;
        }
      } catch (e) {
        console.error("Error parsing redirect URL:", e);
      }

      return `${baseUrl}/dashboard`;
    },

    async signIn({ user, account, profile, email, credentials }) {
      // Allow sign in to proceed
      return true;
    },

    // CRITICAL: Override new user redirect for invite flows
    async newUser({ user, isNewUser }) {
      // This callback is called after user creation but before redirect
      // We can't directly redirect here, but we can set a flag
      return true;
    },
  },

  pages: {
    // Remove the newUser redirect - handle this in your app logic instead
    // newUser: "/onboarding", // COMMENT THIS OUT

    error: "/auth/error",
    signIn: "/signup",
  },

  events: {
    async createUser({ user }) {
      // This is called when a new user is created
      // You could store some flag here if needed
      console.log("New user created:", user.email);
    },
  },
};

export const { auth, handlers } = NextAuth(authOptions);
export default NextAuth(authOptions);
