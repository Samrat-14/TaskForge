import { CheckIcon, LockIcon } from "lucide-react";
import Link from "next/link";

import { AuthCard } from "@/components/auth/auth-card";
import { AcceptInviteForm } from "@/components/invite/accept-invite-form";
import { OrgLogo } from "@/components/org-logo";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { UserAvatar } from "@/components/user-avatar";
import { db } from "@/lib/db";
import { formatDate } from "@/lib/format";
import { getOpenInvitation, invitedRole } from "@/lib/invitations";
import { getSession } from "@/lib/session";

const ROLE_ACCESS = {
  member: {
    allowed: ["Work on tasks assigned to you", "Comment and move tasks across the board"],
    locked: "Creating projects requires Manager",
  },
  manager: {
    allowed: ["Create projects and tasks for the team", "Invite and remove members"],
    locked: "Changing roles requires Owner",
  },
};

export default async function InvitePage({ params }: PageProps<"/invite/[id]">) {
  const { id } = await params;
  const invitation = await getOpenInvitation(id);
  const session = await getSession();

  if (!invitation) {
    return (
      <AuthCard
        title="This invite is no longer valid"
        description="It was revoked, already used or has expired. Ask the person who invited you to send a new one."
      >
        <Button asChild className="h-11 rounded-lg text-sm">
          <Link href="/">Go to TaskForge</Link>
        </Button>
      </AuthCard>
    );
  }

  if (session && session.user.email !== invitation.email) {
    return (
      <AuthCard
        title={`This invite is for ${invitation.email}`}
        description={`You're logged in as ${session.user.email}. Log out from the user menu, then open the invite link again.`}
      >
        <Button asChild variant="outline" className="h-11 rounded-lg text-sm">
          <Link href="/">Back to TaskForge</Link>
        </Button>
      </AuthCard>
    );
  }

  const existingUser = await db.user.findUnique({
    where: { email: invitation.email },
  });
  const role = invitedRole(invitation.role);
  const { organization, user: inviter } = invitation;

  return (
    <Card className="w-full max-w-105 gap-4 rounded-lg border border-border p-8 text-[13px] ring-0">
      <div className="flex items-center gap-3">
        <OrgLogo name={organization.name} logo={organization.logo} color={organization.color} />
        <UserAvatar name={inviter.name} image={inviter.image} color={inviter.color} size="lg" />
      </div>
      <div>
        <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
          Join {organization.name}
        </h1>
        <p className="mt-0.5 text-muted-foreground">
          <b className="text-foreground">{inviter.name}</b> invited you to collaborate on{" "}
          {organization.name} as
        </p>
        <div className="mt-2">
          <RoleBadge role={role} />
        </div>
      </div>
      <ul className="flex flex-col gap-1.5">
        {ROLE_ACCESS[role].allowed.map((item) => (
          <li key={item} className="flex items-center gap-1.5">
            <CheckIcon className="size-4 text-success-text" />
            {item}
          </li>
        ))}
        <li className="flex items-center gap-1.5 text-muted-foreground">
          <LockIcon className="size-4" />
          {ROLE_ACCESS[role].locked}
        </li>
      </ul>
      <AcceptInviteForm
        invitationId={invitation.id}
        email={invitation.email}
        signedIn={session !== null}
        hasAccount={existingUser !== null}
      />
      <p className="text-center text-xs text-muted-foreground">
        Invite expires {formatDate(invitation.expiresAt)}
      </p>
    </Card>
  );
}
