import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";
import { organization } from "better-auth/plugins/organization";

import { db } from "@/lib/db";
import { sendEmail } from "@/lib/email";
import { ac, manager, member, owner } from "@/lib/permissions";

const AVATAR_COLORS = [
  "#6D28D9",
  "#1D4ED8",
  "#BE185D",
  "#0E7490",
  "#B45309",
  "#15803D",
  "#9F1239",
  "#334155",
];

export const auth = betterAuth({
  appName: "TaskForge",
  database: prismaAdapter(db, { provider: "postgresql" }),
  user: {
    additionalFields: {
      color: {
        type: "string",
        required: false,
        input: false,
        defaultValue: () => AVATAR_COLORS[Math.floor(Math.random() * AVATAR_COLORS.length)],
      },
    },
  },
  emailAndPassword: {
    enabled: true,
    revokeSessionsOnPasswordReset: true,
    sendResetPassword: async ({ user, url }) => {
      try {
        await sendEmail({
          to: user.email,
          subject: "Reset your TaskForge password",
          heading: "Reset your password",
          text: `Hi ${user.name},\n\nClick the link below to choose a new password. It expires in 1 hour.\n\n${url}\n\nIf you didn't ask to reset your password, you can ignore this email.`,
          action: { label: "Choose a new password", url },
        });
      } catch (error) {
        console.error("Failed to send reset password email:", error);
      }
    },
  },
  socialProviders: {
    github: {
      clientId: process.env.GITHUB_CLIENT_ID ?? "",
      clientSecret: process.env.GITHUB_CLIENT_SECRET ?? "",
    },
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
            console.error("Failed to send welcome email:", error);
          }
        },
      },
    },
  },
  plugins: [
    magicLink({
      disableSignUp: true,
      sendMagicLink: async ({ email, url }) => {
        try {
          await sendEmail({
            to: email,
            subject: "Your TaskForge sign-in link",
            heading: "Sign in to TaskForge",
            text: `Click the link below to sign in to TaskForge. It expires in 5 minutes.\n\n${url}\n\nIf you didn't ask for this link, you can ignore this email.`,
            action: { label: "Sign in", url },
          });
        } catch (error) {
          console.error("Failed to send magic link email:", error);
        }
      },
    }),
    organization({
      ac,
      roles: { owner, manager, member },
      invitationExpiresIn: 60 * 60 * 24 * 7,
      cancelPendingInvitationsOnReInvite: true,
      sendInvitationEmail: async ({ email, organization, inviter, invitation }) => {
        const url = `${process.env.BETTER_AUTH_URL}/invite/${invitation.id}`;
        try {
          console.log("INVITE_URL: ", url);
          await sendEmail({
            to: email,
            subject: `${inviter.user.name} invited you to ${organization.name} on TaskForge`,
            heading: `Join ${organization.name} on TaskForge`,
            text: `Hi,\n\n${inviter.user.name} invited you to join ${organization.name} on TaskForge.\n\nAccept the invitation here. The link expires in 7 days.\n\n${url}\n\nIf you weren't expecting this, you can ignore this email.`,
            action: { label: "Accept invitation", url },
          });
        } catch (error) {
          console.error("Failed to send invitation email:", error);
        }
      },
      schema: {
        organization: {
          additionalFields: {
            color: { type: "string", required: false, defaultValue: "#4F46E5" },
            taskPrefix: { type: "string", required: false, defaultValue: "TF" },
            taskCounter: { type: "number", defaultValue: 100, input: false },
          },
        },
      },
    }),
    nextCookies(),
  ],
});
