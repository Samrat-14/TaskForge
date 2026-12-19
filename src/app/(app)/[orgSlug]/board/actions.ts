"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

// import { audit } from "@/lib/audit";
import { db } from "@/lib/db";
import { getMembership, requirePermission } from "@/lib/organizations";
import { formatTaskKey, parseStatuses, statusesSchema, type BoardStatus } from "@/lib/statuses";
import { formatShortDate } from "@/lib/format";
import {
  // commentSchema,
  createTaskSchema,
  // updateTaskSchema,
  // type TaskChanges,
} from "@/lib/validations/task";

export type CreateTaskState = {
  errors?: { title?: string[] };
  success?: boolean;
};

export async function createTask(
  orgSlug: string,
  projectId: string,
  _previousState: CreateTaskState,
  formData: FormData,
): Promise<CreateTaskState> {
  const { organization, userId } = await requirePermission(orgSlug, {
    task: ["create"],
  });

  const result = createTaskSchema.safeParse({
    title: String(formData.get("title") ?? ""),
    statusKey: String(formData.get("statusKey") ?? ""),
  });
  if (!result.success) {
    return { errors: z.flattenError(result.error).fieldErrors };
  }

  const project = await db.project.findFirst({
    where: { id: projectId, organizationId: organization.id },
  });
  const statuses = project ? parseStatuses(project.statuses) : [];
  if (!project || !statuses.some((s) => s.key === result.data.statusKey)) {
    return { errors: { title: ["This column no longer exists."] } };
  }

  const { taskCounter } = await db.organization.update({
    where: { id: organization.id },
    data: { taskCounter: { increment: 1 } },
  });
  const lastTask = await db.task.findFirst({
    where: { projectId, statusKey: result.data.statusKey },
    orderBy: { position: "desc" },
  });

  const task = await db.task.create({
    data: {
      organizationId: organization.id,
      projectId,
      number: taskCounter,
      title: result.data.title,
      statusKey: result.data.statusKey,
      position: (lastTask?.position ?? 0) + 1,
    },
  });
  await db.activity.create({
    data: {
      organizationId: organization.id,
      taskId: task.id,
      actorId: userId,
      type: "CREATED",
      verb: "created",
      target: formatTaskKey(organization.taskPrefix, task.number),
      detail: `in ${project.name}`,
    },
  });

  revalidatePath(`/${orgSlug}/board`);
  return { success: true };
}

// export async function moveTask(
//   orgSlug: string,
//   taskId: string,
//   statusKey: string,
//   position?: number,
// ) {
//   const { organization, userId } = await getMembership(orgSlug);

//   const task = await db.task.findFirst({
//     where: { id: taskId, organizationId: organization.id },
//     include: { project: true },
//   });
//   const statuses = task ? parseStatuses(task.project.statuses) : [];
//   const column = statuses.find((status) => status.key === statusKey);
//   if (!task || !column) {
//     return { ok: false };
//   }

//   const isLastColumn = statuses[statuses.length - 1].key === statusKey;
//   let newPosition = position;
//   if (newPosition === undefined) {
//     const lastTask = await db.task.findFirst({
//       where: { projectId: task.projectId, statusKey },
//       orderBy: { position: "desc" },
//     });
//     newPosition = (lastTask?.position ?? 0) + 1;
//   }
//   await db.task.update({
//     where: { id: task.id },
//     data: {
//       statusKey,
//       position: newPosition,
//       completedAt: isLastColumn ? (task.completedAt ?? new Date()) : null,
//     },
//   });

//   if (task.statusKey !== statusKey) {
//     await db.activity.create({
//       data: {
//         organizationId: organization.id,
//         taskId: task.id,
//         actorId: userId,
//         type: isLastColumn ? "COMPLETED" : "MOVED",
//         verb: isLastColumn ? "completed" : "moved",
//         target: formatTaskKey(organization.taskPrefix, task.number),
//         detail: isLastColumn ? "" : `to ${column.name}`,
//       },
//     });
//   }

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { ok: true };
// }

// export async function saveStatuses(orgSlug: string, projectId: string, statuses: BoardStatus[]) {
//   const membership = await requirePermission(orgSlug, {
//     board: ["customize"],
//   });
//   const { organization } = membership;

//   const result = statusesSchema
//     .min(1, "A board needs at least one column")
//     .max(8, "A board can have at most 8 columns")
//     .safeParse(statuses);
//   if (!result.success) {
//     return { error: result.error.issues[0].message };
//   }
//   const names = result.data.map((status) => status.name.trim());
//   if (names.some((name) => name === "")) {
//     return { error: "Every column needs a name" };
//   }

//   const project = await db.project.findFirst({
//     where: { id: projectId, organizationId: organization.id },
//   });
//   if (!project) {
//     return { error: "Project not found" };
//   }

//   const keptKeys = result.data.map((status) => status.key);
//   const orphaned = await db.task.count({
//     where: { projectId, statusKey: { notIn: keptKeys } },
//   });
//   if (orphaned > 0) {
//     return { error: "Move the tasks out of a column before deleting it" };
//   }

//   const before = parseStatuses(project.statuses);
//   await db.$transaction(async (tx) => {
//     await tx.project.update({
//       where: { id: project.id },
//       data: { statuses: result.data },
//     });
//     await audit(tx, membership, {
//       category: "PROJECTS",
//       action: "board.statuses_updated",
//       description: `Updated the statuses of ${project.name}`,
//       changes: [
//         {
//           field: "statuses",
//           before: before.map((status) => status.name).join(", "),
//           after: names.join(", "),
//         },
//       ],
//     });
//   });

//   revalidatePath(`/${orgSlug}/board`);
//   return { error: null };
// }

// export async function updateTask(orgSlug: string, taskId: string, changes: TaskChanges) {
//   const { organization, userId } = await requirePermission(orgSlug, {
//     task: ["update"],
//   });

//   const result = updateTaskSchema.safeParse(changes);
//   if (!result.success) {
//     return { error: result.error.issues[0].message };
//   }
//   const data = result.data;

//   const task = await db.task.findFirst({
//     where: { id: taskId, organizationId: organization.id },
//   });
//   if (!task) {
//     return { error: "Task not found" };
//   }

//   let assigneeName = "";
//   if (data.assigneeId) {
//     const assignee = await db.member.findFirst({
//       where: { organizationId: organization.id, userId: data.assigneeId },
//       include: { user: true },
//     });
//     if (!assignee) {
//       return { error: "That person isn't in this organization" };
//     }
//     assigneeName = assignee.user.name;
//   }

//   let dueDate: Date | null | undefined = undefined;
//   if (data.dueDate === null) {
//     dueDate = null;
//   } else if (data.dueDate) {
//     dueDate = new Date(`${data.dueDate}T12:00:00`);
//   }

//   await db.task.update({
//     where: { id: task.id },
//     data: {
//       title: data.title,
//       description: data.description,
//       priority: data.priority,
//       assigneeId: data.assigneeId,
//       dueDate,
//       labels: data.labels,
//     },
//   });

//   const target = formatTaskKey(organization.taskPrefix, task.number);
//   const activity = {
//     organizationId: organization.id,
//     taskId: task.id,
//     actorId: userId,
//     target,
//   };
//   if (data.assigneeId !== undefined) {
//     await db.activity.create({
//       data: {
//         ...activity,
//         type: "ASSIGNED",
//         verb: data.assigneeId ? "assigned" : "unassigned",
//         detail: data.assigneeId ? `to ${assigneeName}` : "",
//       },
//     });
//   }
//   if (data.priority) {
//     await db.activity.create({
//       data: {
//         ...activity,
//         type: "UPDATED",
//         verb: "set the priority of",
//         detail: `to ${data.priority.charAt(0)}${data.priority.slice(1).toLowerCase()}`,
//       },
//     });
//   }
//   if (dueDate !== undefined) {
//     await db.activity.create({
//       data: {
//         ...activity,
//         type: "UPDATED",
//         verb: "changed the due date of",
//         detail: dueDate ? `to ${formatShortDate(dueDate)}` : "to none",
//       },
//     });
//   }
//   if (data.description !== undefined) {
//     await db.activity.create({
//       data: {
//         ...activity,
//         type: "UPDATED",
//         verb: "updated the description of",
//         detail: "",
//       },
//     });
//   }
//   if (data.title) {
//     await db.activity.create({
//       data: { ...activity, type: "UPDATED", verb: "renamed", detail: "" },
//     });
//   }

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { error: null };
// }

// export type CommentState = {
//   error?: string;
//   success?: boolean;
// };

// export async function addComment(
//   orgSlug: string,
//   taskId: string,
//   _previousState: CommentState,
//   formData: FormData,
// ): Promise<CommentState> {
//   const { organization, userId } = await getMembership(orgSlug);

//   const result = commentSchema.safeParse({
//     body: String(formData.get("body") ?? ""),
//   });
//   if (!result.success) {
//     return { error: result.error.issues[0].message };
//   }

//   const task = await db.task.findFirst({
//     where: { id: taskId, organizationId: organization.id },
//   });
//   if (!task) {
//     return { error: "Task not found" };
//   }

//   await db.activity.create({
//     data: {
//       organizationId: organization.id,
//       taskId: task.id,
//       actorId: userId,
//       type: "COMMENTED",
//       verb: "commented on",
//       target: formatTaskKey(organization.taskPrefix, task.number),
//       body: result.data.body,
//     },
//   });

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { success: true };
// }

// export async function deleteTask(orgSlug: string, taskId: string) {
//   const membership = await requirePermission(orgSlug, {
//     task: ["delete"],
//   });
//   const { organization } = membership;

//   const task = await db.task.findFirst({
//     where: { id: taskId, organizationId: organization.id },
//     include: { project: true },
//   });
//   if (!task) {
//     return { ok: false };
//   }
//   const status = parseStatuses(task.project.statuses).find((item) => item.key === task.statusKey);
//   const key = formatTaskKey(organization.taskPrefix, task.number);

//   await db.$transaction(async (tx) => {
//     await tx.task.delete({ where: { id: task.id } });
//     await audit(tx, membership, {
//       category: "TASKS",
//       action: "task.deleted",
//       description: `Deleted ${key} "${task.title}"`,
//       changes: [
//         { field: "title", before: task.title, after: "—" },
//         {
//           field: "status",
//           before: status?.name ?? task.statusKey,
//           after: "Deleted",
//         },
//       ],
//     });
//   });

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { ok: true };
// }
