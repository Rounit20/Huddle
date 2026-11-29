import NextAuthImport from "next-auth";
import CredentialsProviderImport from "next-auth/providers/credentials";
import GitHubProviderImport from "next-auth/providers/github";
import GoogleProviderImport from "next-auth/providers/google";

import { dbConn } from "@/lib/mongo";
import User from "@/model/user-model";

const resolveCjsDefault = (mod) => (typeof mod === "function" ? mod : mod?.default || mod);
const NextAuth = resolveCjsDefault(NextAuthImport);
const CredentialsProvider = resolveCjsDefault(CredentialsProviderImport);
const GitHubProvider = resolveCjsDefault(GitHubProviderImport);
const GoogleProvider = resolveCjsDefault(GoogleProviderImport);

// ✅ EXPORT THIS
export const authOptions = {
    providers: [
        CredentialsProvider({
            name: "Credentials",
            credentials: {
                email: {},
                password: {},
                provider: {},
            },

            async authorize(credentials) {
                // ⚡ Instant Demo / Test User bypass (Works without Database!)
                if (
                    credentials?.email === "demo@microland.com" ||
                    credentials?.email === "test@microland.com" ||
                    credentials?.provider === "demo"
                ) {
                    return {
                        id: "65f1a2b3c4d5e6f7a8b9c0d1",
                        name: "Alex Rivera",
                        email: "demo@microland.com",
                        bio: "Full-stack engineer passionate about cloud architectures, AI agents, and hackathons.",
                        githubID: "octocat",
                        country: "United States",
                        skills: ["React", "Next.js", "Python", "TypeScript", "Node.js", "Docker", "MongoDB", "FastAPI"],
                        teams: ["65f1a2b3c4d5e6f7a8b9c0d2"],
                        isAdmin: false,
                    };
                }

                await dbConn();

                if (credentials.provider === "facebook") {
                    const user = await User.findOne({ email: credentials.email });

                    if (!user) throw new Error("User not found");

                    return {
                        id: user._id.toString(),
                        name: user.name,
                        email: user.email,
                        bio: user.bio,
                        githubID: user.githubID,
                        country: user.country,
                        skills: user.skills,
                        teams: user.teams,
                        isAdmin: user.isAdmin,
                    };
                }

                const user = await User.findOne({ email: credentials.email });

                if (!user) throw new Error("User not found");

                const isMatch = await user.matchPassword(credentials.password);

                if (!isMatch) throw new Error("Invalid credentials");

                return {
                    id: user._id.toString(),
                    name: user.name,
                    email: user.email,
                    bio: user.bio,
                    githubID: user.githubID,
                    country: user.country,
                    skills: user.skills,
                    teams: user.teams,
                    isAdmin: user.isAdmin,
                };
            },
        }),

        ...(process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID && process.env.NEXT_PUBLIC_GITHUB_CLIENT_SECRET
            ? [
                  GitHubProvider({
                      clientId: process.env.NEXT_PUBLIC_GITHUB_CLIENT_ID,
                      clientSecret: process.env.NEXT_PUBLIC_GITHUB_CLIENT_SECRET,
                  }),
              ]
            : []),

        ...(process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID && process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_SECRET
            ? [
                  GoogleProvider({
                      clientId: process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_ID,
                      clientSecret: process.env.NEXT_PUBLIC_GOOGLE_AUTH_CLIENT_SECRET,
                  }),
              ]
            : []),
    ],

    session: {
        strategy: "jwt",
    },

    callbacks: {
        async signIn({ user, account }) {
            await dbConn();

            if (account.provider !== "credentials") {
                const existingUser = await User.findOne({ email: user.email });

                if (!existingUser) {
                    throw new Error("User not found. Please sign up first.");
                }

                user.id = existingUser._id.toString();
                user.isAdmin = existingUser.isAdmin;
                user.skills = existingUser.skills;
                user.teams = existingUser.teams;
                user.country = existingUser.country;
                user.githubID = existingUser.githubID;
            }

            return true;
        },

        // 🔥 IMPORTANT FOR PROFILE UPDATE
        async jwt({ token, user, trigger, session }) {
            if (user) {
                token.user = user;
            }

            if (trigger === "update") {
                token.user = session.user;
            }

            return token;
        },

        async session({ session, token }) {
            session.user = token.user;
            return session;
        },
    },

    pages: {
        signIn: "/login",
    },

    secret: process.env.NEXTAUTH_SECRET || process.env.JWT_SECRET,
};

// ✅ USE IT HERE
const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };