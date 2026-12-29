"use client";

import { Trash2Icon } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";

import { deleteTask } from "@/app/(app)/[orgSlug]/board/actions";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

type DeleteTaskButtonProps = {
  orgSlug: string;
  taskId: string;
  taskKey: string;
  title: string;
};

export function DeleteTaskButton({ orgSlug, taskId, taskKey, title }: DeleteTaskButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  function handleDelete() {
    startTransition(async () => {
      const result = await deleteTask(orgSlug, taskId);
      if (!result.ok) {
        toast.error("Couldn't delete the task. Try again.");
        return;
      }
      setOpen(false);
      const params = new URLSearchParams(searchParams);
      params.delete("task");
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
      toast(`Deleted ${taskKey}`);
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Delete task">
              <Trash2Icon />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Delete task</TooltipContent>
      </Tooltip>
      <DialogContent className="sm:max-w-120">
        <DialogHeader>
          <DialogTitle className="text-destructive-text">Delete {taskKey}?</DialogTitle>
          <DialogDescription>
            &ldquo;{title}&rdquo; and its comments and history are removed for everyone. This
            can&apos;t be undone.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={pending}
            onClick={handleDelete}
            className="bg-destructive text-white hover:bg-destructive-text"
          >
            <Trash2Icon />
            Delete task
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
