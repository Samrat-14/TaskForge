import { ArrowRightIcon } from "lucide-react";
import Link from "next/link";

import type { Task } from "@/generated/prisma/client";
import { CompleteTaskCheckbox } from "@/components/dashboard/complete-task-checkbox";
import { Panel } from "@/components/dashboard/panel";
import { DueDate } from "@/components/due-date";
import { PriorityBadge } from "@/components/priority-badge";
import { Button } from "@/components/ui/button";
import { formatTaskKey } from "@/lib/statuses";

type MyTasksProps = {
  orgSlug: string;
  taskPrefix: string | null;
  tasks: Task[];
};

export function MyTasks({ orgSlug, taskPrefix, tasks }: MyTasksProps) {
  return (
    <Panel
      title={
        <>
          My tasks <span className="font-medium text-muted-foreground">{tasks.length}</span>
        </>
      }
      action={
        <Button asChild variant="ghost" size="sm" className="h-7.5 text-xs">
          <Link href={`/${orgSlug}/board?mine=1`}>
            Open on board
            <ArrowRightIcon />
          </Link>
        </Button>
      }
    >
      {tasks.map((task) => {
        const key = formatTaskKey(taskPrefix, task.number);
        return (
          <div
            key={task.id}
            className="flex min-h-13 items-center gap-2.5 border-b border-border px-4 py-2.5 last:border-b-0"
          >
            <CompleteTaskCheckbox orgSlug={orgSlug} taskId={task.id} title={task.title} />
            <span className="w-13 shrink-0 font-mono text-xs whitespace-nowrap text-muted-foreground">
              {key}
            </span>
            <Link
              href={`/${orgSlug}/board?task=${key}`}
              className="min-w-0 grow truncate font-medium hover:text-primary"
            >
              {task.title}
            </Link>
            <span className="max-[820px]:hidden">
              <PriorityBadge priority={task.priority} />
            </span>
            {task.dueDate && <DueDate date={task.dueDate} className="w-16 justify-end" />}
          </div>
        );
      })}
      {tasks.length === 0 && (
        <p className="px-4 py-9 text-center text-muted-foreground">
          Nothing assigned to you. When a Manager assigns you a task it shows up here with its due
          date.
        </p>
      )}
    </Panel>
  );
}
