import { notFound } from "next/navigation";
import { cache } from "react";

import { db } from "@/lib/db";
// import { can, type PermissionRequest } from "@/lib/permissions";
import { requireSession } from "@/lib/session";

export const ROLE_LABELS: Record<string, string> = {
  owner: "Owner",
  manager: "Manager",
  member: "Member",
};

export const getMembership = cache(async (orgSlug: string) => {
  const session = await requireSession();

  const membership = await db.member.findFirst({
    where: { userId: session.user.id, organization: { slug: orgSlug } },
    // include: { organization: true, user: true },
    include: { organization: true },
  });
  if (!membership) {
    notFound();
  }

  return membership;
});

export async function getMemberships(userId: string) {
  return db.member.findMany({
    where: { userId },
    include: {
      // organization: {
      //   include: {
      //     subscription: true,
      //     _count: { select: { members: true } },
      //   },
      // },
      organization: true,
    },
    orderBy: { createdAt: "asc" },
  });
}

// export async function requirePermission(orgSlug: string, request: PermissionRequest) {
//   const membership = await getMembership(orgSlug);
//   if (!can(membership.role, request)) {
//     throw new Error("Your role doesn't allow this. Ask an Owner for access.");
//   }
//   return membership;
// }

// export async function getOrganizationOwner(organizationId: string) {
//   const owner = await db.member.findFirst({
//     where: { organizationId, role: "owner" },
//     include: { user: true },
//     orderBy: { createdAt: "asc" },
//   });
//   return owner?.user ?? null;
// }

// export async function getOrganizationMembers(organizationId: string) {
//   const members = await db.member.findMany({
//     where: { organizationId },
//     include: { user: true },
//     orderBy: { createdAt: "asc" },
//   });
//   return members.map((member) => ({
//     id: member.user.id,
//     name: member.user.name,
//     color: member.user.color,
//   }));
// }
