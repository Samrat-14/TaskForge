"use client";

import Link from "next/link";
import { useActionState } from "react";

import { signUp, type SignUpState } from "@/app/(auth)/actions";
import { AuthField } from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";

const initialState: SignUpState = {};

export function SignUpForm() {
  const [state, formAction, pending] = useActionState(signUp, initialState);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthField
        id="name"
        name="name"
        label="Full name"
        placeholder="Maya Chen"
        autoComplete="name"
        defaultValue={state.values?.name}
        errors={state.errors?.name}
      />
      <AuthField
        id="email"
        name="email"
        type="email"
        label="Work email"
        placeholder="you@company.com"
        autoComplete="email"
        defaultValue={state.values?.email}
        errors={state.errors?.email}
      />
      <AuthField
        id="password"
        name="password"
        type="password"
        label="Password"
        placeholder="At least 8 characters"
        autoComplete="new-password"
        errors={state.errors?.password}
      />
      {state.message && (
        <p role="alert" className="text-[13px] text-destructive-text">
          {state.message}
        </p>
      )}

      <Button
        type="submit"
        disabled={pending}
        className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
      >
        {pending ? "Creating account…" : "Create account"}
      </Button>

      <p className="text-center text-[11px] text-muted-foreground">
        By continuing you agree to the Terms and Privacy Policy.
      </p>
      <p className="text-center text-xs text-muted-foreground">
        Have an account?{" "}
        <Link href="/login" className="font-medium text-primary">
          Log in
        </Link>
      </p>
    </form>
  );
}
