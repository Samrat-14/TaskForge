// import { OrgSwitcher, type OrganizationOption } from "@/components/app/org-switcher";
import { SidebarNav } from "@/components/app/sidebar-nav";
import { OrgLogo } from "@/components/org-logo";
import { ROLE_LABELS } from "@/lib/organizations";
// import { UserMenu } from "@/components/app/user-menu";
import { cn } from "@/lib/utils";

// type SidebarProps = {
//   current: OrganizationOption;
//   organizations: OrganizationOption[];
//   projects: { id: string; name: string; color: string }[];
//   user: {
//     name: string;
//     email: string;
//     image?: string | null;
//     color?: string | null;
//   };
//   className?: string;
// };

type SidebarProps = {
  organization: { name: string; slug: string; logo: string | null };
  role: string;
  memberCount: number;
};

export function Sidebar({ organization, role, memberCount }: SidebarProps) {
  return (
    // <aside
    //   className={cn(
    //     "flex h-full w-60 shrink-0 flex-col border-r border-border bg-subtle",
    //     className,
    //   )}
    // >
    //   <div className="px-2 pt-2.5 pb-1.5">
    //     <OrgSwitcher current={current} organizations={organizations} />
    //   </div>
    //   <div className="flex-1 overflow-y-auto px-2 py-1">
    //     <SidebarNav
    //       orgSlug={current.slug}
    //       memberCount={current.memberCount}
    //       role={current.role}
    //       projects={projects}
    //     />
    //   </div>
    //   <div className="border-t border-border p-2">
    //     <UserMenu user={user} role={current.role} orgSlug={current.slug} />
    //   </div>
    // </aside>
    <aside className="flex h-full w-60 shrink-0 flex-col border-r border-border bg-subtle">
      <div className="px-2 pt-2.5 pb-1.5">
        <div className="flex items-center gap-2 px-2 py-1.5">
          <OrgLogo
            name={organization.name}
            logo={organization.logo}
            className="size-6.5 rounded-[7px] text-xs"
          />
          <div className="flex min-w-0 flex-col">
            <span className="truncate font-semibold">{organization.name}</span>
            <span className="text-[11px] text-muted-foreground">
              Free · you&apos;re {ROLE_LABELS[role]}
            </span>
          </div>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto px-2 py-1">
        <SidebarNav orgSlug={organization.slug} memberCount={memberCount} />
      </div>
      {/* <div className="border-t border-border p-2">
        <UserMenu user={user} role={current.role} orgSlug={current.slug} />
      </div> */}
    </aside>
  );
}
