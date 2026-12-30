import { ExternalLinkIcon, LockIcon, TriangleAlertIcon } from "lucide-react";
import Link from "next/link";

// import { CancelSubscription } from "@/components/billing/cancel-subscription";
import { CurrentPlanCard } from "@/components/billing/current-plan-card";
// import { InvoiceTable } from "@/components/billing/invoice-table";
import { PlanCards } from "@/components/billing/plan-cards";
// import { PortalButton } from "@/components/billing/portal-button";
// import { ResumePlanButton } from "@/components/billing/resume-plan-button";
// import { SeatLimitBanner } from "@/components/billing/seat-limit-banner";
// import { SeatStepper } from "@/components/billing/seat-stepper";
// import { SeatsCard } from "@/components/billing/seats-card";
import { UpgradeButton } from "@/components/billing/upgrade-button";
import { RoleBadge } from "@/components/role-badge";
import { Button } from "@/components/ui/button";
import { getSeatUsage, getSubscription, isPaid, planLabel, PRO_SEAT_PRICE } from "@/lib/billing";
import { daysUntil, formatDate, formatShortDate } from "@/lib/format";
import { getMembership, getOrganizationOwner } from "@/lib/organizations";
import { can } from "@/lib/permissions";
// import { getInvoices, previewSeatCharge } from "@/lib/stripe";

export default async function BillingPage({
  params,
  searchParams,
}: PageProps<"/[orgSlug]/billing">) {
  const { orgSlug } = await params;
  const { seats: requestedSeats } = await searchParams;
  const { organization, role } = await getMembership(orgSlug);
  const subscription = await getSubscription(organization.id);
  // const seats = await getSeatUsage(organization.id);

  if (!can(role, { billing: ["manage"] })) {
    const owner = await getOrganizationOwner(organization.id);
    const subject = encodeURIComponent(`A seat for ${organization.name}`);
    return (
      <div className="mx-auto flex max-w-7xl flex-col p-6">
        <section className="mx-auto my-16 flex max-w-130 flex-col items-center gap-2.5 rounded-lg border border-border bg-card px-8 py-10 text-center shadow-xs">
          <div className="mb-2 flex size-11 items-center justify-center rounded-[10px] border border-border bg-subtle text-muted-foreground shadow-xs">
            <LockIcon className="size-5" />
          </div>
          <h2 className="text-[15px] font-semibold">Billing is managed by Owners</h2>
          <p className="text-muted-foreground">
            Only an <RoleBadge role="owner" /> can change the plan, seats or payment method in{" "}
            {organization.name}.
          </p>
          <div className="mt-2 flex w-full items-center gap-2 rounded-lg border border-border px-3.5 py-3 text-left">
            <span className="font-semibold">Current plan</span>
            <span className="inline-flex h-5 items-center rounded-full bg-primary-soft px-1.75 text-[11px] font-medium text-primary-text">
              {planLabel(subscription)}
            </span>
          </div>
          {owner && (
            <Button asChild variant="outline" className="mt-2">
              <a href={`mailto:${owner.email}?subject=${subject}`}>Ask {owner.name} for a seat</a>
            </Button>
          )}
        </section>
      </div>
    );
  }

  // let stepper: React.ReactNode = null;
  // if (subscription?.stripeSubscriptionId && subscription.currentPeriodEnd) {
  //   const asked = Number(requestedSeats);
  //   const draft = Number.isInteger(asked) ? Math.max(asked, seats.used) : subscription.seats;
  //   const charge =
  //     draft > subscription.seats
  //       ? await previewSeatCharge(
  //           subscription.stripeCustomerId,
  //           subscription.stripeSubscriptionId,
  //           draft,
  //         )
  //       : null;
  //   stepper = (
  //     <SeatStepper
  //       key={draft}
  //       orgSlug={orgSlug}
  //       seats={subscription.seats}
  //       seatPrice={PRO_SEAT_PRICE}
  //       minimum={seats.used}
  //       initialDraft={draft}
  //       initialCharge={charge}
  //       renewsOn={formatShortDate(subscription.currentPeriodEnd)}
  //       daysLeft={daysUntil(subscription.currentPeriodEnd)}
  //     />
  //   );
  // }

  // const paid = isPaid(subscription);
  // const invoices = subscription ? await getInvoices(subscription.stripeCustomerId) : [];

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">Billing</h1>
          <p className="mt-0.5 text-muted-foreground">
            Seat-based subscription, handled by Stripe.
          </p>
        </div>
        {/* {paid && (
          <PortalButton orgSlug={orgSlug} className="h-9 px-3.5">
            <ExternalLinkIcon />
            Stripe customer portal
          </PortalButton>
        )} */}
      </div>
      {/* {subscription?.status === "past_due" && (
        <div className="flex items-center gap-2.5 rounded-lg border border-destructive-border bg-destructive-soft py-2.5 pr-3 pl-3.5 leading-normal text-destructive-text">
          <TriangleAlertIcon className="size-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <b>Your last payment failed.</b> Stripe retries the card automatically. Update your
            payment method to keep Pro.
          </div>
          <PortalButton orgSlug={orgSlug} className="h-[30px] text-xs">
            Update payment method
          </PortalButton>
        </div>
      )} */}
      {/* {paid && subscription?.cancelAtPeriodEnd && subscription.currentPeriodEnd && (
        <div className="flex items-center gap-2.5 rounded-lg border border-destructive-border bg-destructive-soft py-2.5 pr-3 pl-3.5 leading-normal text-destructive-text">
          <TriangleAlertIcon className="size-4 shrink-0" />
          <div className="min-w-0 flex-1">
            <b>Your Pro plan ends on {formatDate(subscription.currentPeriodEnd)}.</b> After that the
            org moves to Free (3 seats). Nothing is deleted.
          </div>
          <ResumePlanButton orgSlug={orgSlug} />
        </div>
      )} */}
      {/* {seats.paid && seats.full && (
        <SeatLimitBanner
          action={
            <Button asChild variant="outline" size="sm" className="h-[30px] text-xs">
              <Link href={`/${orgSlug}/billing?seats=${seats.limit + 1}`}>Add 1 seat</Link>
            </Button>
          }
        >
          <b>
            Seat limit reached ({seats.used}/{seats.limit}).
          </b>{" "}
          {seats.pendingInvites} pending invite(s) can&apos;t join until you add seats.
        </SeatLimitBanner>
      )} */}
      <div className="grid gap-4 lg:grid-cols-2">
        <CurrentPlanCard subscription={subscription}>
          {/* {paid ? (
            <PortalButton orgSlug={orgSlug}>Update payment method</PortalButton>
          ) : (
            <UpgradeButton orgSlug={orgSlug} />
          )} */}
          {!isPaid(subscription) && <UpgradeButton orgSlug={orgSlug} />}
        </CurrentPlanCard>
        {/* <SeatsCard seats={seats}>{stepper}</SeatsCard> */}
      </div>
      <PlanCards
        currentPlan={planLabel(subscription)}
        actions={{
          // Free: (
          //   <PortalButton orgSlug={orgSlug} className="mt-1 w-full">
          //     Downgrade to Free
          //   </PortalButton>
          // ),
          Pro: <UpgradeButton orgSlug={orgSlug} className="mt-1 w-full" />,
        }}
      />
      {/* <InvoiceTable invoices={invoices} /> */}
      {/* {paid && subscription?.currentPeriodEnd && (
        <CancelSubscription
          orgSlug={orgSlug}
          organizationName={organization.name}
          seats={subscription.seats}
          endsOn={formatDate(subscription.currentPeriodEnd)}
          canceled={subscription.cancelAtPeriodEnd}
        />
      )} */}
    </div>
  );
}
