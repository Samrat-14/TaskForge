"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

// import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { requirePermission } from "@/lib/organizations";
import { DEFAULT_STATUSES } from "@/lib/statuses";
import { createProjectSchema, updateProjectSchema } from "@/lib/validations/project";

const PROJECT_COLORS = [
  "#2563EB",
  "#15803D",
  "#9333EA",
  "#C2410C",
  "#0E7490",
  "#BE185D",
  "#4F46E5",
  "#CA8A04",
];

export type CreateProjectState = {
  errors?: { name?: string[]; client?: string[] };
  success?: boolean;
};

export async function createProject(
  orgSlug: string,
  _previousState: CreateProjectState,
  formData: FormData,
): Promise<CreateProjectState> {
  const membership = await requirePermission(orgSlug, {
    project: ["create"],
  });
  const { organization, userId } = membership;

  const result = createProjectSchema.safeParse({
    name: String(formData.get("name") ?? ""),
    client: String(formData.get("client") ?? ""),
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const projectCount = await db.project.count({
    where: { organizationId: organization.id },
  });

  await db.$transaction(async (tx) => {
    await tx.project.create({
      data: {
        organizationId: organization.id,
        name: result.data.name,
        client: result.data.client || "Internal",
        color: PROJECT_COLORS[projectCount % PROJECT_COLORS.length],
        statuses: DEFAULT_STATUSES,
        ownerId: userId,
      },
    });
    // await audit(tx, membership, {
    //   category: "PROJECTS",
    //   action: "project.created",
    //   description: `Created project "${result.data.name}"`,
    //   changes: [
    //     { field: "name", before: "—", after: result.data.name },
    //     { field: "owner", before: "—", after: membership.user.name },
    //   ],
    // });
  });

  revalidatePath(`/${orgSlug}`, "layout");
  return { success: true };
}

async function setProjectStatus(orgSlug: string, projectId: string, status: "ACTIVE" | "ARCHIVED") {
  const membership = await requirePermission(orgSlug, {
    project: ["archive"],
  });

  const project = await db.project.findFirst({
    where: { id: projectId, organizationId: membership.organizationId },
  });
  if (!project) {
    return;
  }

  const archiving = status === "ARCHIVED";
  await db.$transaction(async (tx) => {
    await tx.project.update({ where: { id: project.id }, data: { status } });
    // await audit(tx, membership, {
    //   category: "PROJECTS",
    //   action: archiving ? "project.archived" : "project.restored",
    //   description: `${archiving ? "Archived" : "Restored"} project "${project.name}"`,
    //   changes: [
    //     {
    //       field: "status",
    //       before: archiving ? "Active" : "Archived",
    //       after: archiving ? "Archived" : "Active",
    //     },
    //     {
    //       field: "board",
    //       before: archiving ? "Editable" : "Read-only",
    //       after: archiving ? "Read-only" : "Editable",
    //     },
    //   ],
    // });
  });

  revalidatePath(`/${orgSlug}`, "layout");
}

export async function archiveProject(orgSlug: string, projectId: string) {
  await setProjectStatus(orgSlug, projectId, "ARCHIVED");
}

export async function restoreProject(orgSlug: string, projectId: string) {
  await setProjectStatus(orgSlug, projectId, "ACTIVE");
}

export type UpdateProjectState = {
  errors?: { status?: string[]; dueDate?: string[] };
  success?: boolean;
};

export async function updateProject(
  orgSlug: string,
  projectId: string,
  _previousState: UpdateProjectState,
  formData: FormData,
): Promise<UpdateProjectState> {
  const { organization } = await requirePermission(orgSlug, {
    project: ["update"],
  });

  const result = updateProjectSchema.safeParse({
    status: String(formData.get("status") ?? ""),
    dueDate: String(formData.get("dueDate") ?? ""),
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const { status, dueDate } = result.data;
  await db.project.updateMany({
    where: {
      id: projectId,
      organizationId: organization.id,
      status: { not: "ARCHIVED" },
    },
    data: {
      status,
      dueDate: dueDate ? new Date(`${dueDate}T12:00:00`) : null,
    },
  });

  revalidatePath(`/${orgSlug}`, "layout");
  return { success: true };
}
