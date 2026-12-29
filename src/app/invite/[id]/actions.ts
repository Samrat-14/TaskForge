"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

// import { audit } from "@/lib/audit";
import { auth } from "@/lib/auth";
// import { getSeatUsage } from "@/lib/billing";
import { db } from "@/lib/db";
import { getOpenInvitation, invitedRole } from "@/lib/invitations";
import { getOrganizationOwner, ROLE_LABELS } from "@/lib/organizations";
import { getSession } from "@/lib/session";
import { acceptInviteSchema } from "@/lib/validations/auth";

export type AcceptInviteState = {
  errors?: { password?: string[] };
  message?: string;
};

function nameFromEmail(email: string) {
  const words = email.split("@")[0].split(/[._-]/);
  return words
    .filter((word) => word !== "")
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
}

async function signInOrSignUp(email: string, password: string) {
  const existingUser = await db.user.findUnique({ where: { email } });
  if (existingUser) {
    const { user } = await auth.api.signInEmail({
      body: { email, password },
      headers: await headers(),
    });
    return user.id;
  }
  const { user } = await auth.api.signUpEmail({
    body: { name: nameFromEmail(email), email, password },
    headers: await headers(),
  });
  return user.id;
}

export async function acceptInvitation(
  invitationId: string,
  _previousState: AcceptInviteState,
  formData: FormData,
): Promise<AcceptInviteState> {
  const invitation = await getOpenInvitation(invitationId);
  if (!invitation) {
    return { message: "This invite is no longer valid." };
  }

  const session = await getSession();
  let userId: string;
  if (session) {
    if (session.user.email !== invitation.email) {
      return { message: `This invite is for ${invitation.email}.` };
    }
    userId = session.user.id;
  } else {
    const result = acceptInviteSchema.safeParse({
      password: String(formData.get("password") ?? ""),
    });
    if (!result.success) {
      return { errors: z.flattenError(result.error).fieldErrors };
    }
    try {
      userId = await signInOrSignUp(invitation.email, result.data.password);
    } catch (error) {
      if (error instanceof APIError) {
        return { message: error.message };
      }
      throw error;
    }
  }

  const role = invitedRole(invitation.role);
  const existingMember = await db.member.findFirst({
    where: { userId, organizationId: invitation.organizationId },
  });
  // const seats = await getSeatUsage(invitation.organizationId);
  // if (!existingMember && seats.full) {
  //   const owner = await getOrganizationOwner(invitation.organizationId);
  //   return {
  //     message: `${invitation.organization.name} has no free seats right now. Ask ${owner?.name ?? "the Owner"} to add one, then try again.`,
  //   };
  // }
  if (!existingMember) {
    await auth.api.addMember({
      body: { userId, role, organizationId: invitation.organizationId },
    });
    // const user = await db.user.findUniqueOrThrow({ where: { id: userId } });
    // const actor = {
    //   organizationId: invitation.organizationId,
    //   userId,
    //   role,
    //   user,
    // };
    await db.$transaction(async (tx) => {
      await tx.activity.create({
        data: {
          organizationId: invitation.organizationId,
          actorId: userId,
          type: "TEAM",
          verb: "joined",
          target: invitation.organization.name,
          detail: `as ${ROLE_LABELS[role]}`,
        },
      });
      // await audit(tx, actor, {
      //   category: "TEAM",
      //   action: "member.joined",
      //   description: `Accepted invite and joined as ${ROLE_LABELS[role]}`,
      //   changes: [{ field: "status", before: "Invited", after: "Active" }],
      // });
    });
  }
  await db.invitation.update({
    where: { id: invitation.id },
    data: { status: "accepted" },
  });

  redirect(`/${invitation.organization.slug}`);
}

export async function declineInvitation(invitationId: string) {
  await db.invitation.updateMany({
    where: { id: invitationId, status: "pending" },
    data: { status: "rejected" },
  });
  redirect("/");
}
