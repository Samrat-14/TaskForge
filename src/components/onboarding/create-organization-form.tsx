"use client";

import { ArrowRightIcon } from "lucide-react";
import { useActionState, useState } from "react";

import { createOrganization, type CreateOrganizationState } from "@/app/onboarding/actions";
import { AuthField } from "@/components/auth/auth-field";
// import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { slugify } from "@/lib/slug";
// import { templateKeys, templates } from "@/lib/templates";

const initialState: CreateOrganizationState = {};

export function CreateOrganizationForm() {
  const [state, formAction, pending] = useActionState(createOrganization, initialState);
  const [name, setName] = useState("");
  const slug = slugify(name);
  const initial = name.trim().charAt(0).toUpperCase() || "T";

  return (
    <form action={formAction} className="w-full max-w-150">
      <Card className="gap-0 rounded-lg border border-border p-0 text-[13px] ring-0">
        <div className="flex flex-col gap-5 p-7">
          <div>
            <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">
              Create your organization
            </h1>
            <p className="mt-0.5 text-muted-foreground">
              An organization holds your projects, team, roles and billing. You can create more
              later.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <AuthField
              id="name"
              name="name"
              label="Organization name"
              placeholder="Pixel & Pine"
              value={name}
              onChange={(event) => setName(event.target.value)}
              errors={state.errors?.name}
            />
            <p className="text-xs text-muted-foreground">
              URL: taskforge.app/
              <b className="font-mono text-foreground">{slug || "your-org"}</b>
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <span className="text-[13px] font-medium text-foreground-secondary">Logo</span>
            {/* <ImageUpload
              name="logo"
              fallback={initial}
              className="rounded-lg border border-dashed border-input bg-subtle p-3.5"
            >
              <div className="font-semibold">Drop a square PNG or SVG</div>
              <div className="text-xs text-muted-foreground">
                At least 256 × 256 px. You can add it later.
              </div>
            </ImageUpload> */}
            <div className="flex items-center gap-3 rounded-lg border border-dashed border-input bg-subtle p-3.5">
              <span className="inline-flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary text-[22px] font-bold text-white">
                {initial}
              </span>
              <div className="grow">
                <div className="font-semibold">Drop a square PNG or SVG</div>
                <div className="text-xs text-muted-foreground">
                  At least 256 × 256 px. You can add it later.
                </div>
              </div>
            </div>
            {state.errors?.logo && (
              <p className="text-xs text-destructive-text">{state.errors.logo[0]}</p>
            )}
          </div>

          {/* <fieldset className="flex flex-col gap-2">
            <legend className="mb-2 text-[13px] font-medium text-foreground-secondary">
              Start with
            </legend>
            {templateKeys.map((key) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border bg-card px-3 py-2.5 shadow-xs hover:border-input has-[:checked]:border-primary has-[:checked]:bg-primary-soft has-[:checked]:ring-1 has-[:checked]:ring-primary"
              >
                <input
                  type="radio"
                  name="template"
                  value={key}
                  defaultChecked={key === "agency"}
                  className="size-4 shrink-0 appearance-none rounded-full border border-input bg-card checked:border-primary checked:bg-primary checked:shadow-[inset_0_0_0_3px_var(--color-card)]"
                />
                <span>
                  <span className="block font-semibold">{templates[key].title}</span>
                  <span className="mt-0.5 block text-xs text-muted-foreground">
                    {templates[key].description}
                  </span>
                </span>
              </label>
            ))}
          </fieldset>
          {state.message && (
            <p role="alert" className="text-[13px] text-destructive-text">
              {state.message}
            </p>
          )} */}
        </div>

        <div className="flex items-center gap-2 rounded-b-lg border-t border-border bg-subtle px-4 py-3">
          <span className="grow text-xs text-muted-foreground">Step 1 of 3</span>
          <Button
            type="submit"
            disabled={slug === "" || pending}
            className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
          >
            {pending ? "Creating…" : "Continue"}
            <ArrowRightIcon />
          </Button>
        </div>
      </Card>
    </form>
  );
}
