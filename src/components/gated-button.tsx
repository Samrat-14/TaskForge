"use client";

import { LockIcon } from "lucide-react";
import { useState } from "react";

import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

type GatedButtonProps = React.ComponentProps<typeof Button> & {
  allowed: boolean;
  requires: "manager" | "owner";
  icon: React.ReactNode;
  organizationName: string;
  roleLabel: string;
  owner: { name: string; email: string } | null;
};

export function GatedButton({
  allowed,
  requires,
  icon,
  organizationName,
  roleLabel,
  owner,
  children,
  className,
  ...props
}: GatedButtonProps) {
  const [open, setOpen] = useState(false);

  if (allowed) {
    return (
      <Button className={className} {...props}>
        {icon}
        {children}
      </Button>
    );
  }

  const requiredLabel = requires === "owner" ? "Owner" : "Manager";
  const ownerName = owner?.name ?? "An Owner";
  const subject = encodeURIComponent(`Access request for ${organizationName}`);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <TooltipTrigger asChild>
          <PopoverTrigger asChild>
            <Button
              {...props}
              aria-disabled="true"
              className={cn(className, "cursor-not-allowed opacity-50")}
            >
              <LockIcon />
              {children}
            </Button>
          </PopoverTrigger>
        </TooltipTrigger>
        <TooltipContent>Requires {requiredLabel}</TooltipContent>
      </Tooltip>
      <PopoverContent className="flex w-75 flex-col gap-2.5 p-3.5">
        <div className="flex items-center gap-2">
          <LockIcon className="size-4 text-muted-foreground" />
          <span className="grow font-semibold">Requires</span>
          <RoleBadge role={requires} />
        </div>
        <p className="text-[12.5px] leading-normal text-foreground-secondary">
          Your role in {organizationName} is {roleLabel}. {ownerName} (Owner) can change your role,
          or you can ask for access.
        </p>
        <div className="flex items-center justify-end gap-2">
          <Button variant="ghost" size="sm" onClick={() => setOpen(false)}>
            Dismiss
          </Button>
          {owner && (
            <Button asChild size="sm">
              <a href={`mailto:${owner.email}?subject=${subject}`}>
                Ask {owner.name.split(" ")[0]}
              </a>
            </Button>
          )}
        </div>
      </PopoverContent>
    </Popover>
  );
}
