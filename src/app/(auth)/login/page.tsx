import { AuthCard } from "@/components/auth/auth-card";
// import { GitHubButton } from "@/components/auth/github-button";
import { LogInForm } from "@/components/auth/log-in-form";
// import { OrDivider } from "@/components/auth/or-divider";

// type LoginPageProps = {
//   searchParams: Promise<{ reset?: string }>;
// };

export default async function LoginPage() {
  // export default async function LoginPage({ searchParams }: LoginPageProps) {
  // const { reset } = await searchParams;

  return (
    <AuthCard
      title="Log in to TaskForge"
      description="Welcome back. Pick up where your team left off."
    >
      {/* {reset === "success" && (
        <p role="status" className="text-[13px] text-success-text">
          Your password was changed. Log in with your new password.
        </p>
      )}
      <GitHubButton label="Continue with GitHub" />
      <OrDivider /> */}
      <LogInForm />
    </AuthCard>
  );
}
