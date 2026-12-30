"use client";

import { CheckIcon, ChevronsUpDownIcon, PlusIcon } from "lucide-react";
import Link from "next/link";

import { switchOrganization } from "@/app/(app)/actions";
import { OrgLogo } from "@/components/org-logo";
import { RoleBadge } from "@/components/role-badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export type OrganizationOption = {
  slug: string;
  name: string;
  logo: string | null;
  color: string | null;
  role: string;
  roleLabel: string;
  memberCount: number;
  planLabel: string;
};

type OrgSwitcherProps = {
  current: OrganizationOption;
  organizations: OrganizationOption[];
};

export function OrgSwitcher({ current, organizations }: OrgSwitcherProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left outline-none hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring">
        <OrgLogo
          name={current.name}
          logo={current.logo}
          color={current.color}
          className="size-6.5 rounded-[7px] text-xs"
        />
        <span className="flex min-w-0 flex-1 flex-col">
          <span className="truncate font-semibold">{current.name}</span>
          <span className="text-[11px] text-muted-foreground">
            {current.planLabel} · you&apos;re {current.roleLabel}
          </span>
        </span>
        <ChevronsUpDownIcon className="size-3.5 text-muted-foreground" />
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="start"
        className="w-(--radix-dropdown-menu-trigger-width) min-w-64"
      >
        <DropdownMenuLabel className="text-[11px] text-muted-foreground">
          Your organizations
        </DropdownMenuLabel>
        {organizations.map((organization) => (
          <DropdownMenuItem
            key={organization.slug}
            onSelect={() => switchOrganization(organization.slug)}
            className="gap-2"
          >
            <OrgLogo
              name={organization.name}
              logo={organization.logo}
              color={organization.color}
              className="size-5 rounded-[5px] text-[10px]"
            />
            <span className="min-w-0 grow">
              <span className="block truncate">{organization.name}</span>
              <span className="text-[11px] text-muted-foreground">
                {current.planLabel} · {organization.memberCount}{" "}
                {organization.memberCount === 1 ? "member" : "members"}
              </span>
            </span>
            <RoleBadge role={organization.role} />
            <span className="inline-flex w-3.5">
              {organization.slug === current.slug && (
                <CheckIcon className="size-3.5 text-primary" />
              )}
            </span>
          </DropdownMenuItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem asChild>
          <Link href="/onboarding">
            <PlusIcon />
            Create organization
          </Link>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
