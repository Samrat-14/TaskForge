"use client";

import { ArchiveIcon, ArchiveRestoreIcon } from "lucide-react";
import { useState, useTransition } from "react";

import { archiveProject, restoreProject } from "@/app/(app)/[orgSlug]/projects/actions";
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

type ArchiveButtonProps = {
  orgSlug: string;
  projectId: string;
  projectName: string;
  archived: boolean;
};

export function ArchiveButton({ orgSlug, projectId, projectName, archived }: ArchiveButtonProps) {
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();

  if (archived) {
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Restore project"
            disabled={pending}
            onClick={() => startTransition(() => restoreProject(orgSlug, projectId))}
          >
            <ArchiveRestoreIcon />
          </Button>
        </TooltipTrigger>
        <TooltipContent>Restore project</TooltipContent>
      </Tooltip>
    );
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DialogTrigger asChild>
            <Button variant="ghost" size="icon-sm" aria-label="Archive project">
              <ArchiveIcon />
            </Button>
          </DialogTrigger>
        </TooltipTrigger>
        <TooltipContent>Archive project</TooltipContent>
      </Tooltip>
      <DialogContent className="sm:max-w-120">
        <DialogHeader>
          <DialogTitle>Archive {projectName}?</DialogTitle>
          <DialogDescription>
            The board becomes read-only and leaves the sidebar. Tasks, comments and history are
            kept, and you can restore it any time from Projects › Archived.
          </DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button
            disabled={pending}
            className="hover:bg-primary-hover"
            onClick={() =>
              startTransition(async () => {
                await archiveProject(orgSlug, projectId);
                setOpen(false);
              })
            }
          >
            <ArchiveIcon />
            Archive project
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
