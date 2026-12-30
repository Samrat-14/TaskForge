"use client";

import { useFormStatus } from "react-dom";

import { startCheckout } from "@/app/(app)/[orgSlug]/billing/actions";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

function SubmitButton({ className }: { className?: string }) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending} className={cn("hover:bg-primary-hover", className)}>
      {pending ? "Opening Stripe…" : "Upgrade to Pro"}
    </Button>
  );
}

type UpgradeButtonProps = {
  orgSlug: string;
  className?: string;
};

export function UpgradeButton({ orgSlug, className }: UpgradeButtonProps) {
  return (
    <form action={startCheckout.bind(null, orgSlug)} className={className}>
      <SubmitButton className={className ? "w-full" : undefined} />
    </form>
  );
}
