"use client";

import { useState, useTransition } from "react";
import { toast } from "sonner";

import { updateTask } from "@/app/(app)/[orgSlug]/board/actions";
import { cn } from "@/lib/utils";

const BOX_CLASSES =
  "w-full rounded-lg border border-border bg-subtle px-3.5 py-3 text-left leading-relaxed whitespace-pre-line text-foreground-secondary";

type TaskDescriptionProps = {
  orgSlug: string;
  taskId: string;
  description: string;
  canEdit: boolean;
};

export function TaskDescription({ orgSlug, taskId, description, canEdit }: TaskDescriptionProps) {
  const [editing, setEditing] = useState(false);
  const [pending, startTransition] = useTransition();

  if (!canEdit) {
    return <div className={BOX_CLASSES}>{description || "No description yet."}</div>;
  }

  if (!editing) {
    return (
      <button
        type="button"
        onClick={() => setEditing(true)}
        aria-label="Edit description"
        aria-busy={pending}
        className={cn(BOX_CLASSES, "cursor-text hover:border-input")}
      >
        {description || (
          <span className="text-muted-foreground">
            Add a description, acceptance criteria, links…
          </span>
        )}
      </button>
    );
  }

  return (
    <textarea
      autoFocus
      defaultValue={description}
      placeholder="Add a description, acceptance criteria, links…"
      aria-label="Description"
      onBlur={(event) => {
        setEditing(false);
        const next = event.target.value.trim();
        if (next === description) return;
        startTransition(async () => {
          const result = await updateTask(orgSlug, taskId, {
            description: next,
          });
          if (result.error) toast.error(result.error);
          else toast("Description saved");
        });
      }}
      className={cn(
        BOX_CLASSES,
        "field-sizing-content min-h-24 resize-none outline-none placeholder:text-muted-foreground focus:border-primary focus:bg-card focus:ring-3 focus:ring-ring/30",
      )}
    />
  );
}
