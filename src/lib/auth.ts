import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";

import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";

export const auth = betterAuth({
  appName: "TaskForge",
  database: prismaAdapter(db, { provider: "postgresql" }),
  emailAndPassword: {
    enabled: true,
  },
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          try {
            await sendEmail({
              to: user.email,
              subject: "Welcome to TaskForge!",
              text: `Hi ${user.name},\n\nYour TaskForge account is ready. Create an organization, invite your team and start planning your first project.\n\n${process.env.BETTER_AUTH_URL}\n\nThe TaskForge team`,
              action: {
                label: "Open TaskForge",
                url: `${process.env.BETTER_AUTH_URL}`,
              },
            });
          } catch (error) {
            console.error(error);
          }
        },
      },
    },
  },
  plugins: [nextCookies()],
});
