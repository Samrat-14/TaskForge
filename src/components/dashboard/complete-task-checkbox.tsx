"use client";

import { useTransition } from "react";

import { completeTask } from "@/app/(app)/[orgSlug]/actions";
import { Checkbox } from "@/components/ui/checkbox";

type CompleteTaskCheckboxProps = {
  orgSlug: string;
  taskId: string;
  title: string;
};

export function CompleteTaskCheckbox({ orgSlug, taskId, title }: CompleteTaskCheckboxProps) {
  const [pending, startTransition] = useTransition();

  return (
    <Checkbox
      aria-label={`Mark "${title}" complete`}
      disabled={pending}
      checked={pending}
      onCheckedChange={() =>
        startTransition(async () => {
          await completeTask(orgSlug, taskId);
        })
      }
    />
  );
}
