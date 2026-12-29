import { LockIcon } from "lucide-react";
import Link from "next/link";

// import { SeatLimitBanner } from "@/components/billing/seat-limit-banner";
// import { SeatUsageBar } from "@/components/billing/seat-usage-bar";
import { RoleBadge } from "@/components/role-badge";
// import { InviteDialog, type SeatNotice } from "@/components/team/invite-dialog";
import { MembersTable } from "@/components/team/members-table";
// import { PendingInvitations } from "@/components/team/pending-invitations";
import { RolePermissions } from "@/components/team/role-permissions";
import { Button } from "@/components/ui/button";
// import { getSeatUsage, getSubscription, PRO_SEAT_PRICE, type SeatUsage } from "@/lib/billing";
import { formatUsd, timeAgo } from "@/lib/format";
import { getMembership, getOrganizationOwner, ROLE_LABELS } from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { requireSession } from "@/lib/session";
// import { previewSeatCharge } from "@/lib/stripe";
import { getPendingInvitations, getTeamMembers } from "@/lib/team";

// async function inviteSeatNotice(
//   organizationId: string,
//   seats: SeatUsage,
//   role: string,
//   ownerName: string,
// ): Promise<SeatNotice | null> {
//   if (!seats.full) {
//     return null;
//   }
//   if (!seats.paid) {
//     return {
//       tone: "warning",
//       title: "No free seats.",
//       text: "The Free plan includes 3 seats, so this invite waits until the organization upgrades to Pro.",
//       button: "Send invite",
//     };
//   }
//   if (role !== "owner") {
//     return {
//       tone: "warning",
//       title: "No free seats.",
//       text: `We'll send the invite and ask ${ownerName} (Owner) to approve 1 extra seat at $${PRO_SEAT_PRICE}/mo.`,
//       button: "Send & request a seat",
//     };
//   }

//   const subscription = await getSubscription(organizationId);
//   let charge = 0;
//   if (subscription?.stripeSubscriptionId) {
//     charge = await previewSeatCharge(
//       subscription.stripeCustomerId,
//       subscription.stripeSubscriptionId,
//       seats.limit + 1,
//     );
//   }
//   return {
//     tone: "info",
//     title: `All ${seats.limit} seats are in use.`,
//     text: `Sending adds 1 seat: ${formatUsd(charge)} today (prorated), then $${(seats.limit + 1) * PRO_SEAT_PRICE}/mo.`,
//     button: "Add seat & send invite",
//   };
// }

export default async function TeamPage({ params }: PageProps<"/[orgSlug]/team">) {
  const { orgSlug } = await params;
  const session = await requireSession();
  const { organization, role } = await getMembership(orgSlug);
  const members = await getTeamMembers(organization.id);
  const organizationOwner = await getOrganizationOwner(organization.id);
  // const invitations = await getPendingInvitations(organization.id);
  // const seats = await getSeatUsage(organization.id);
  // const canManageBilling = can(role, { billing: ["manage"] });
  // const seatNotice = can(role, { invitation: ["create"] })
  //   ? await inviteSeatNotice(organization.id, seats, role, organizationOwner?.name ?? "an Owner")
  //   : null;

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
            Team &amp; Roles
          </h1>
          <p className="mt-0.5 text-muted-foreground">
            {/* {seats.used} of {seats.limit} seats used · roles control what each person can do */}
            {members.length} members · roles control what each person can do
          </p>
        </div>
        {/* <InviteDialog
          orgSlug={orgSlug}
          allowed={can(role, { invitation: ["create"] })}
          canInviteManagers={role === "owner"}
          organizationName={organization.name}
          roleLabel={roleLabels[role]}
          owner={organizationOwner}
          seatNotice={seatNotice}
        /> */}
      </div>
      {role === "member" && (
        <div className="flex items-center gap-2.5 rounded-lg bg-primary-soft py-2.5 pr-3 pl-3.5 leading-normal text-primary-text">
          <LockIcon className="size-4 shrink-0" />
          <div>
            You&apos;re a <RoleBadge role="member" /> in {organization.name}. Inviting and removing
            people requires <RoleBadge role="manager" />; changing roles requires{" "}
            <RoleBadge role="owner" />. Click a locked button to request access.
          </div>
        </div>
      )}
      {/* {seats.full && (
        <SeatLimitBanner
          action={
            canManageBilling && (
              <Button asChild variant="outline" size="sm" className="h-[30px] text-xs">
                <Link
                  href={
                    seats.paid
                      ? `/${orgSlug}/billing?seats=${seats.limit + 1}`
                      : `/${orgSlug}/billing`
                  }
                >
                  {seats.paid ? `Add seat · $${PRO_SEAT_PRICE}/mo` : "Upgrade to Pro"}
                </Link>
              </Button>
            )
          }
        >
          <b>All {seats.limit} seats are in use.</b>{" "}
          {canManageBilling
            ? "Pending invites can't join until you add a seat."
            : "Pending invites can't join until an Owner adds a seat."}
        </SeatLimitBanner>
      )} */}
      <section className="rounded-lg border border-border bg-card shadow-xs">
        <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
          <span className="font-semibold">
            Members <span className="font-medium text-muted-foreground">{members.length}</span>
          </span>
          {/* <div className="flex w-[200px] items-center gap-2">
            <SeatUsageBar percent={seats.percent} />
            <span className="text-xs text-muted-foreground tabular-nums">
              {seats.used}/{seats.limit}
            </span>
          </div> */}
        </div>
        <MembersTable
          orgSlug={orgSlug}
          members={members}
          currentUserId={session.user.id}
          canChangeRoles={can(role, { member: ["update"] })}
          canRemove={can(role, { member: ["delete"] })}
          viewerRole={role}
          organizationName={organization.name}
          roleLabel={ROLE_LABELS[role]}
          owner={organizationOwner}
        />
      </section>
      {/* <PendingInvitations
        orgSlug={orgSlug}
        canManage={can(role, { invitation: ["create", "cancel"] })}
        waitingForSeat={seats.full}
        invitations={invitations.map((invitation) => ({
          id: invitation.id,
          email: invitation.email,
          role: invitation.role ?? "member",
          invitedBy: invitation.user.name,
          sent: timeAgo(invitation.createdAt),
        }))}
      /> */}
      <RolePermissions currentRole={role} />
    </div>
  );
}
