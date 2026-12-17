import { redirect } from "next/navigation";

import { getMemberships } from "@/lib/organizations";
import { requireSession } from "@/lib/session";

export default async function HomePage() {
  const { session, user } = await requireSession();
  const memberships = await getMemberships(user.id);

  if (memberships.length === 0) {
    redirect("/onboarding");
  }

  const active = memberships.find(
    (membership) => membership.organizationId === session.activeOrganizationId,
  );
  const organization = (active ?? memberships[0]).organization;

  redirect(`/${organization.slug}`);
}
