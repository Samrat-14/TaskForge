import { LockIcon, SearchIcon } from "lucide-react";

import { AuditFilters, AuditRangeSelect } from "@/components/audit/audit-filters";
import { AuditTable } from "@/components/audit/audit-table";
import { EmptyState } from "@/components/empty-state";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { countAuditEvents, getAuditActors, getAuditEvents } from "@/lib/audit";
import { getMembership, getOrganizationOwner } from "@/lib/organizations";
import { can } from "@/lib/permissions";

export default async function AuditLogPage({
  params,
  searchParams,
}: PageProps<"/[orgSlug]/audit">) {
  const { orgSlug } = await params;
  const { q, actor, range, category } = await searchParams;
  const { organization, role } = await getMembership(orgSlug);

  if (!can(role, { auditLog: ["read"] })) {
    const owner = await getOrganizationOwner(organization.id);
    const subject = encodeURIComponent(`Audit log access for ${organization.name}`);
    return (
      <div className="mx-auto flex max-w-7xl flex-col p-6">
        <section className="mx-auto my-16 flex max-w-130 flex-col items-center gap-2.5 rounded-lg border border-border bg-card px-8 py-10 text-center shadow-xs">
          <div className="mb-2 flex size-11 items-center justify-center rounded-[10px] border border-border bg-subtle text-muted-foreground shadow-xs">
            <LockIcon className="size-5" />
          </div>
          <h2 className="text-[15px] font-semibold">The audit log requires Manager</h2>
          <p className="text-muted-foreground">
            Audit events include role changes, deletions and billing activity, so only{" "}
            <RoleBadge role="manager" /> and <RoleBadge role="owner" /> can see them.
          </p>
          {owner && (
            <Button asChild variant="outline" className="mt-2">
              <a href={`mailto:${owner.email}?subject=${subject}`}>
                Request access from {owner.name}
              </a>
            </Button>
          )}
        </section>
      </div>
    );
  }

  const filters = {
    query: typeof q === "string" ? q : undefined,
    actor: typeof actor === "string" ? actor : undefined,
    days: typeof range === "string" ? Number(range) : 90,
    category: typeof category === "string" ? category : undefined,
  };
  const events = await getAuditEvents(organization.id, filters);
  const counts = await countAuditEvents(organization.id, filters);
  const actors = await getAuditActors(organization.id);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">Audit log</h1>
          <p className="mt-0.5 text-muted-foreground">
            Every sensitive action in {organization.name}, append-only. Click an event to see what
            changed.
          </p>
        </div>
        <AuditRangeSelect />
      </div>
      <AuditFilters actors={actors} counts={counts} />
      <section className="rounded-lg border border-border bg-card shadow-xs">
        {events.length > 0 ? (
          <AuditTable events={events} />
        ) : (
          <EmptyState
            icon={<SearchIcon />}
            title="No events match"
            body="Change the date range, category, actor or search."
            className="py-10"
          />
        )}
        <div className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
          <span className="grow text-[12.5px] text-muted-foreground">
            Showing {events.length} events
          </span>
          <span className="text-xs text-muted-foreground">
            Rows are written by the server action that makes the change and can&apos;t be edited.
          </span>
        </div>
      </section>
    </div>
  );
}
