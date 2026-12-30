"use client";

import { CheckIcon } from "lucide-react";
import { toast } from "sonner";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    name: "Free",
    price: "$0",
    unit: "up to 3 seats",
    features: [
      "3 projects",
      "Owner / Manager / Member roles",
      "7-day audit log",
      "Default statuses",
    ],
  },
  {
    name: "Pro",
    price: "$16",
    unit: "per seat / month",
    features: [
      "Unlimited projects",
      "Custom board statuses",
      "90-day audit log",
      "Seat-based billing",
    ],
  },
  {
    name: "Agency",
    price: "$29",
    unit: "per seat / month",
    features: ["Everything in Pro", "Client guest access", "1-year audit log", "SSO (SAML)"],
  },
];

type PlanCardsProps = {
  currentPlan: string;
  actions?: Record<string, React.ReactNode>;
};

export function PlanCards({ currentPlan, actions = {} }: PlanCardsProps) {
  return (
    <section className="rounded-lg border border-border bg-card shadow-xs">
      <div className="flex min-h-13 items-center justify-between gap-2 border-b border-border px-4 py-2.5">
        <span className="font-semibold">Plans</span>
        <span className="text-xs text-muted-foreground">
          Prices in USD, billed monthly per seat
        </span>
      </div>
      <div className="grid gap-3 p-4 md:grid-cols-3">
        {PLANS.map((plan) => {
          const isCurrent = plan.name === currentPlan;
          return (
            <div
              key={plan.name}
              className={cn(
                "flex flex-col gap-2.5 rounded-lg border border-border bg-card p-4",
                isCurrent && "border-primary ring-1 ring-primary",
              )}
            >
              <div className="flex items-center">
                <span className="grow font-semibold">{plan.name}</span>
                {isCurrent && (
                  <span className="inline-flex h-5 items-center rounded-full bg-primary-soft px-1.75 text-[11px] font-medium text-primary-text">
                    Current
                  </span>
                )}
              </div>
              <div>
                <span className="text-2xl font-semibold tracking-[-0.02em]">{plan.price}</span>{" "}
                <span className="text-[12.5px] text-muted-foreground">{plan.unit}</span>
              </div>
              <ul className="flex flex-1 flex-col gap-1.5 text-xs text-foreground-secondary">
                {plan.features.map((feature) => (
                  <li key={feature} className="flex items-center gap-1.5">
                    <CheckIcon className="size-4 text-success-text" />
                    {feature}
                  </li>
                ))}
              </ul>
              {isCurrent && (
                <Button variant="outline" disabled className="mt-1 w-full">
                  Current plan
                </Button>
              )}
              {!isCurrent && plan.name === "Agency" && (
                <Button
                  variant="outline"
                  className="mt-1 w-full"
                  onClick={() =>
                    toast("Thanks! We'll email you about Agency within one business day.")
                  }
                >
                  Talk to sales
                </Button>
              )}
              {!isCurrent && actions[plan.name]}
            </div>
          );
        })}
      </div>
    </section>
  );
}
