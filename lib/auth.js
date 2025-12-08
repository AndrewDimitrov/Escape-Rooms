import NextAuth from "next-auth";
import Resend from "next-auth/providers/resend";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import { sendVerificationRequest } from "@/lib/auth-email";

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    Resend({
      apiKey: process.env.RESEND_KEY,
      from: "no-reply@e.goescapify.com",
      name: "resend",
      sendVerificationRequest,
    }),
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,

  session: {
    strategy: "database",
  },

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

    async session({ session, user }) {
      // Add user id to session (useful for queries)
      if (session?.user) {
        session.user.id = user.id;
      }
      return session;
    },
  },

  pages: {
    // Remove the newUser redirect - handle this in your app logic instead
    // newUser: "/onboarding", // COMMENT THIS OUT

    error: "/auth/error",
    signIn: "/signup",
    verifyRequest: "/verify-request",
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
