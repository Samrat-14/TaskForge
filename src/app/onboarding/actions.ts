"use server";

import { APIError } from "better-auth/api";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";

// import { audit } from "@/lib/audit";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
// import { requirePermission, roleLabels } from "@/lib/organizations";
import { requireSession } from "@/lib/session";
import { slugify, taskPrefixFor } from "@/lib/slug";
// import { templates, type TemplateKey } from "@/lib/templates";
import { createOrganizationSchema } from "@/lib/validations/organization";
// import { inviteSchema } from "@/lib/validations/team";

export type CreateOrganizationState = {
  name?: string;
  errors?: { name?: string[]; logo?: string[] };
  message?: string;
};

export async function createOrganization(
  _previousState: CreateOrganizationState,
  formData: FormData,
): Promise<CreateOrganizationState> {
  const { user } = await requireSession();

  const name = String(formData.get("name") ?? "");
  const result = createOrganizationSchema.safeParse({
    name,
    logo: String(formData.get("logo") ?? ""),
    // template: String(formData.get("template") ?? "empty"),
  });
  if (!result.success) {
    return { name, errors: z.flattenError(result.error).fieldErrors };
  }

  const slug = slugify(result.data.name);
  if (slug === "") {
    return { name, errors: { name: ["Use at least one letter or number"] } };
  }

  // let organizationId = "";
  try {
    const organization = await auth.api.createOrganization({
      body: {
        name: result.data.name,
        slug,
        logo: result.data.logo || undefined,
        taskPrefix: taskPrefixFor(result.data.name),
      },
      headers: await headers(),
    });
    // organizationId = organization?.id ?? "";
  } catch (error) {
    if (error instanceof APIError) {
      return {
        name,
        message: `taskforge.app/${slug} is taken. Try a different name.`,
      };
    }
    throw error;
  }

  // if (organizationId) {
  //   await createStarterProject(organizationId, user.id, result.data.template);
  // }

  // redirect(`/onboarding/${slug}/invite`);
  redirect(`/onboarding/${slug}/done`);
}

// async function createStarterProject(
//   organizationId: string,
//   userId: string,
//   templateKey: TemplateKey,
// ) {
//   const template = templates[templateKey];
//   if (template.statuses.length === 0) {
//     return;
//   }

//   const project = await db.project.create({
//     data: {
//       organizationId,
//       name: template.title,
//       client: template.client,
//       color: "#2563EB",
//       statuses: template.statuses,
//       ownerId: userId,
//       dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
//     },
//   });

//   for (const [index, task] of template.tasks.entries()) {
//     const { taskCounter } = await db.organization.update({
//       where: { id: organizationId },
//       data: { taskCounter: { increment: 1 } },
//     });
//     await db.task.create({
//       data: {
//         organizationId,
//         projectId: project.id,
//         number: taskCounter,
//         title: task.title,
//         statusKey: task.statusKey,
//         position: index + 1,
//         assigneeId: userId,
//       },
//     });
//   }
// }

// export type InviteTeamState = {
//   message?: string;
// };

// export async function inviteTeam(
//   orgSlug: string,
//   _previousState: InviteTeamState,
//   formData: FormData,
// ): Promise<InviteTeamState> {
//   const membership = await requirePermission(orgSlug, {
//     invitation: ["create"],
//   });
//   const { organization, userId } = membership;
//   const role = String(formData.get("role") ?? "member");
//   const emails = formData.getAll("email").map(String);

//   if (role === "manager" && membership.role !== "owner") {
//     return { message: "Only Owners can invite Managers." };
//   }

//   const failed: string[] = [];
//   for (const email of emails) {
//     const result = inviteSchema.safeParse({ email, role });
//     if (!result.success) {
//       failed.push(email);
//       continue;
//     }
//     try {
//       await auth.api.createInvitation({
//         body: {
//           email: result.data.email,
//           role: result.data.role,
//           organizationId: organization.id,
//         },
//         headers: await headers(),
//       });
//       await db.$transaction(async (tx) => {
//         await tx.activity.create({
//           data: {
//             organizationId: organization.id,
//             actorId: userId,
//             type: "TEAM",
//             verb: "invited",
//             target: result.data.email,
//             detail: `as ${roleLabels[result.data.role]}`,
//           },
//         });
//         await audit(tx, membership, {
//           category: "TEAM",
//           action: "member.invited",
//           description: `Invited ${result.data.email} as ${roleLabels[result.data.role]}`,
//           changes: [
//             { field: "email", before: "—", after: result.data.email },
//             { field: "role", before: "—", after: roleLabels[result.data.role] },
//           ],
//         });
//       });
//     } catch (error) {
//       if (error instanceof APIError) {
//         failed.push(`${email} (${error.message})`);
//       } else {
//         console.error(error);
//         failed.push(email);
//       }
//     }
//   }

//   if (failed.length > 0) {
//     return {
//       message: `We couldn't invite ${failed.join(", ")}.`,
//     };
//   }

//   redirect(`/onboarding/${orgSlug}/done`);
// }
