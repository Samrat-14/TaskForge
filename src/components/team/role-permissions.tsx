import { CheckIcon, MinusIcon } from "lucide-react";

import { RoleBadge } from "@/components/role-badge";
import { ROLE_LABELS } from "@/lib/organizations";
import { can, type PermissionRequest } from "@/lib/permissions";
import { cn } from "@/lib/utils";

const ROWS: { label: string; request: PermissionRequest | null }[] = [
  { label: "View projects and tasks", request: null },
  { label: "Move tasks and comment", request: null },
  { label: "Create and edit tasks", request: { task: ["create", "update"] } },
  { label: "Customize board statuses", request: { board: ["customize"] } },
  { label: "Create projects", request: { project: ["create"] } },
  { label: "Invite members", request: { invitation: ["create"] } },
  { label: "Remove members", request: { member: ["delete"] } },
  { label: "View audit log", request: { auditLog: ["read"] } },
  { label: "Change roles", request: { member: ["update"] } },
  { label: "Archive projects", request: { project: ["archive"] } },
  { label: "Manage billing and seats", request: { billing: ["manage"] } },
  { label: "Delete organization", request: { organization: ["delete"] } },
];

const ROLES = ["owner", "manager", "member"];

const CELL = "flex items-center border-b border-border px-3 py-[9px]";

export function RolePermissions({ currentRole }: { currentRole: string }) {
  return (
    <section className="rounded-lg border border-border bg-card shadow-xs">
      <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <div>
          <div className="font-semibold">Role permissions</div>
          <div className="text-xs text-muted-foreground">
            Enforced on the server by requirePermission() in every server action
          </div>
        </div>
        <span className="inline-flex h-5 items-center rounded-sm border border-border bg-muted px-1.75 text-[11px] font-semibold text-foreground-secondary">
          You: {ROLE_LABELS[currentRole]}
        </span>
      </div>
      <div className="overflow-x-auto">
        <div className="grid min-w-135 grid-cols-[minmax(200px,1fr)_repeat(3,110px)] text-xs">
          <div className={cn(CELL, "bg-subtle font-semibold")}>Permission</div>
          {ROLES.map((role) => (
            <div
              key={role}
              className={cn(
                CELL,
                "justify-center bg-subtle",
                role === currentRole && "bg-primary-soft",
              )}
            >
              <RoleBadge role={role} />
            </div>
          ))}
          {ROWS.map((row) => (
            <PermissionRow
              key={row.label}
              label={row.label}
              request={row.request}
              currentRole={currentRole}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

type PermissionRowProps = {
  label: string;
  request: PermissionRequest | null;
  currentRole: string;
};

function PermissionRow({ label, request, currentRole }: PermissionRowProps) {
  return (
    <>
      <div className={CELL}>{label}</div>
      {ROLES.map((role) => {
        const allowed = request === null || can(role, request);
        return (
          <div
            key={role}
            className={cn(CELL, "justify-center", role === currentRole && "bg-primary-soft")}
          >
            {allowed ? (
              <CheckIcon className="size-4 text-success-text" role="img" aria-label="Allowed" />
            ) : (
              <MinusIcon className="size-4 text-input" role="img" aria-label="Not allowed" />
            )}
          </div>
        );
      })}
    </>
  );
}
