"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";
import { GithubIcon } from "@/components/icons/github-icon";
import { authClient } from "@/lib/auth-client";

export function GitHubButton({ label }: { label: string }) {
  const [pending, setPending] = useState(false);

  async function signInWithGitHub() {
    setPending(true);
    await authClient.signIn.social({ provider: "github", callbackURL: "/" });
  }

  return (
    <Button
      type="button"
      variant="outline"
      onClick={signInWithGitHub}
      disabled={pending}
      className="h-11 rounded-lg text-sm"
    >
      <GithubIcon />
      {pending ? "Redirecting to GitHub…" : label}
    </Button>
  );
}
