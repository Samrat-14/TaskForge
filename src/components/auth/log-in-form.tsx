"use client";

import { MailIcon } from "lucide-react";
import Link from "next/link";
import { useActionState } from "react";

// import { logIn, sendMagicLink, type LogInState, type MagicLinkState } from "@/app/(auth)/actions";
import { logIn, type LogInState } from "@/app/(auth)/actions";
import { AuthField } from "@/components/auth/auth-field";
import { Button } from "@/components/ui/button";

const initialState: LogInState = {};
// const initialMagicLinkState: MagicLinkState = {};

export function LogInForm() {
  const [state, formAction, pending] = useActionState(logIn, initialState);
  // const [magicLinkState, magicLinkAction, magicLinkPending] = useActionState(
  //   sendMagicLink,
  //   initialMagicLinkState,
  // );

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <AuthField
        id="email"
        name="email"
        type="email"
        label="Work email"
        placeholder="maya@acmestudio.dev"
        autoComplete="email"
        defaultValue={state.email}
        errors={state.errors?.email}
        // defaultValue={state.email ?? magicLinkState.email}
        // errors={state.errors?.email ?? magicLinkState.errors?.email}
      />
      <AuthField
        id="password"
        name="password"
        type="password"
        label="Password"
        labelAction={
          <Link href="/forgot-password" className="text-xs text-primary">
            Forgot password?
          </Link>
        }
        placeholder="••••••••••"
        autoComplete="current-password"
        errors={state.errors?.password}
      />
      {state.message && (
        <p role="alert" className="text-[13px] text-destructive-text">
          {state.message}
        </p>
      )}

      {/* {magicLinkState.message && (
        <p role="alert" className="text-[13px] text-destructive-text">
          {magicLinkState.message}
        </p>
      )}
      {magicLinkState.sentTo && (
        <p role="status" className="text-[13px] text-success-text">
          Check your inbox: we sent a sign-in link to {magicLinkState.sentTo}.
        </p>
      )} */}

      <Button
        type="submit"
        disabled={pending}
        className="h-11 rounded-lg px-4.5 text-sm hover:bg-primary-hover"
      >
        {pending ? "Logging in…" : "Log in"}
      </Button>
      {/* <Button
        type="submit"
        formAction={magicLinkAction}
        variant="ghost"
        disabled={magicLinkPending}
        className="h-11 rounded-lg text-sm text-foreground-secondary"
      >
        <MailIcon />
        {magicLinkPending ? "Sending link…" : "Email me a magic link"}
      </Button> */}

      <p className="text-center text-xs text-muted-foreground">
        No account?{" "}
        <Link href="/signup" className="font-medium text-primary">
          Create one
        </Link>
      </p>
    </form>
  );
}
