"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { audit } from "@/lib/audit";
import { FREE_SEATS, getSubscription, isPaid, PRO_SEAT_PRICE } from "@/lib/billing";
import { db } from "@/lib/db";
import { formatDate, formatUsd } from "@/lib/format";
import { requirePermission } from "@/lib/organizations";
import { requireSession } from "@/lib/session";
import { getProPrice, previewSeatCharge, stripe, syncSubscription } from "@/lib/stripe";
// import { cancelReasons, cancelReasonSchema } from "@/lib/validations/billing";

export async function startCheckout(orgSlug: string) {
  const { organization } = await requirePermission(orgSlug, {
    billing: ["manage"],
  });
  const { user } = await requireSession();
  const billingUrl = `${process.env.BETTER_AUTH_URL}/${orgSlug}/billing`;

  let subscription = await getSubscription(organization.id);
  if (subscription && isPaid(subscription)) {
    redirect(billingUrl);
  }
  if (!subscription) {
    const customer = await stripe.customers.create({
      name: organization.name,
      email: user.email,
      metadata: { organizationId: organization.id },
    });
    subscription = await db.subscription.create({
      data: { organizationId: organization.id, stripeCustomerId: customer.id },
    });
  }

  const price = await getProPrice();
  const memberCount = await db.member.count({
    where: { organizationId: organization.id },
  });

  const checkout = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: subscription.stripeCustomerId,
    line_items: [{ price: price.id, quantity: Math.max(memberCount, FREE_SEATS) }],
    subscription_data: { metadata: { organizationId: organization.id } },
    success_url: `${process.env.BETTER_AUTH_URL}/api/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: billingUrl,
  });
  if (!checkout.url) {
    throw new Error("Stripe didn't return a checkout URL");
  }

  redirect(checkout.url);
}

// export async function previewSeatChange(orgSlug: string, seats: number) {
//   const { organization } = await requirePermission(orgSlug, {
//     billing: ["manage"],
//   });
//   const subscription = await getSubscription(organization.id);
//   if (!subscription?.stripeSubscriptionId || !isPaid(subscription)) {
//     return null;
//   }
//   if (seats <= subscription.seats) {
//     return 0;
//   }

//   return previewSeatCharge(subscription.stripeCustomerId, subscription.stripeSubscriptionId, seats);
// }

// export async function updateSeats(orgSlug: string, seats: number) {
//   const membership = await requirePermission(orgSlug, {
//     billing: ["manage"],
//   });
//   const { organization } = membership;
//   const subscription = await getSubscription(organization.id);
//   if (!subscription?.stripeSubscriptionId || !isPaid(subscription)) {
//     return { ok: false, message: "Upgrade to Pro before buying seats." };
//   }

//   const members = await db.member.count({
//     where: { organizationId: organization.id },
//   });
//   if (!Number.isInteger(seats) || seats < members) {
//     return { ok: false, message: `You need at least ${members} seats.` };
//   }
//   if (seats === subscription.seats) {
//     return { ok: false, message: "That's already your seat count." };
//   }

//   const previousSeats = subscription.seats;
//   const adding = seats > previousSeats;
//   let charged = 0;
//   try {
//     const current = await stripe.subscriptions.retrieve(subscription.stripeSubscriptionId);
//     const updated = await stripe.subscriptions.update(current.id, {
//       items: [{ id: current.items.data[0].id, quantity: seats }],
//       proration_behavior: adding ? "always_invoice" : "none",
//       payment_behavior: "error_if_incomplete",
//       expand: ["latest_invoice"],
//     });
//     const invoice = updated.latest_invoice;
//     if (adding && invoice && typeof invoice === "object") {
//       charged = invoice.amount_paid;
//     }
//   } catch (error) {
//     console.error(error);
//     return { ok: false, message: "Stripe couldn't update your seats." };
//   }

//   const before = previousSeats * PRO_SEAT_PRICE;
//   const after = seats * PRO_SEAT_PRICE;
//   await syncSubscription(subscription.stripeCustomerId);
//   await audit(db, membership, {
//     category: "BILLING",
//     action: "subscription.seats_updated",
//     description: `Seats changed from ${previousSeats} to ${seats} ($${before} → $${after} per month)`,
//     changes: [
//       { field: "seats", before: String(previousSeats), after: String(seats) },
//       {
//         field: "monthly",
//         before: formatUsd(before * 100),
//         after: formatUsd(after * 100),
//       },
//       { field: "charged today", before: "—", after: formatUsd(charged) },
//     ],
//   });

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { ok: true, message: "", charged };
// }

// export async function openCustomerPortal(orgSlug: string) {
//   const { organization } = await requirePermission(orgSlug, {
//     billing: ["manage"],
//   });
//   const subscription = await getSubscription(organization.id);
//   if (!subscription) {
//     redirect(`/${orgSlug}/billing`);
//   }

//   const portal = await stripe.billingPortal.sessions.create({
//     customer: subscription.stripeCustomerId,
//     return_url: `${process.env.BETTER_AUTH_URL}/${orgSlug}/billing`,
//   });
//   redirect(portal.url);
// }

// export async function cancelSubscription(orgSlug: string, reason: string) {
//   const membership = await requirePermission(orgSlug, {
//     billing: ["manage"],
//   });
//   const subscription = await getSubscription(membership.organization.id);
//   if (!subscription?.stripeSubscriptionId || !isPaid(subscription)) {
//     return { ok: false, message: "There's no Pro plan to cancel." };
//   }
//   const feedback = cancelReasonSchema.safeParse(reason);
//   if (!feedback.success) {
//     return { ok: false, message: "Pick a reason first." };
//   }

//   try {
//     await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
//       cancel_at_period_end: true,
//       cancellation_details: { feedback: feedback.data },
//     });
//   } catch (error) {
//     console.error(error);
//     return { ok: false, message: "Stripe couldn't cancel the plan." };
//   }

//   const synced = await syncSubscription(subscription.stripeCustomerId);
//   const endsOn = synced?.currentPeriodEnd
//     ? formatDate(synced.currentPeriodEnd)
//     : "the end of the period";
//   const picked = cancelReasons.find((item) => item.value === feedback.data);
//   await audit(db, membership, {
//     category: "BILLING",
//     action: "subscription.cancel_scheduled",
//     description: `Scheduled cancellation at period end (${endsOn})`,
//     changes: [
//       { field: "cancel_at_period_end", before: "false", after: "true" },
//       { field: "reason", before: "—", after: picked?.label ?? "Other" },
//     ],
//   });

//   revalidatePath(`/${orgSlug}`, "layout");
//   return {
//     ok: true,
//     message: `Pro will end on ${endsOn}. You can resume any time before then.`,
//   };
// }

// export async function resumeSubscription(orgSlug: string) {
//   const membership = await requirePermission(orgSlug, {
//     billing: ["manage"],
//   });
//   const subscription = await getSubscription(membership.organization.id);
//   if (!subscription?.stripeSubscriptionId || !subscription.cancelAtPeriodEnd) {
//     return { ok: false, message: "This plan isn't set to cancel." };
//   }

//   try {
//     await stripe.subscriptions.update(subscription.stripeSubscriptionId, {
//       cancel_at_period_end: false,
//     });
//   } catch (error) {
//     console.error(error);
//     return { ok: false, message: "Stripe couldn't resume the plan." };
//   }

//   await syncSubscription(subscription.stripeCustomerId);
//   await audit(db, membership, {
//     category: "BILLING",
//     action: "subscription.resumed",
//     description: "Resumed Pro subscription",
//     changes: [{ field: "cancel_at_period_end", before: "true", after: "false" }],
//   });

//   revalidatePath(`/${orgSlug}`, "layout");
//   return { ok: true, message: "Pro plan resumed" };
// }
