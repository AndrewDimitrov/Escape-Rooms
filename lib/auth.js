import NextAuth from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { MongoDBAdapter } from "@auth/mongodb-adapter";
import clientPromise from "@/lib/mongodb";
import User from "@/models/User"

export const authOptions = {
  adapter: MongoDBAdapter(clientPromise),
  providers: [
    GoogleProvider({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
  ],
  secret: process.env.AUTH_SECRET,
  pages: {
    signIn: "/signin",
  },
  events: {
    async createUser({ user }) {
      try {
        await connectMongo();

        // First check if user exists in our User model
        const dbUser = await User.findOne({ email: user.email });
        if (!dbUser) {
          return;
        }

        // Use the MongoDB _id as the owner ID
        const ownerId = dbUser._id.toString();

        // Check if project already exists
        const exists = await Project.findOne({ owner: ownerId });
        if (exists) {
          return;
        }

        // Create the initial project
        await Project.create({
          name: "Project 1",
          owner: ownerId,
          members: [
            {
              user: ownerId,
              email: user.email,
              isOwner: true,
              status: "accepted",
              joinedAt: new Date(),
              invitedBy: ownerId,
            },
          ],
          domains: [],
          allowAllDomains: true,
        });
      } catch (error) {
        console.error(error);
      }
    },
  },
};

export const { handlers, auth } = NextAuth(authOptions);
export default NextAuth(authOptions);
