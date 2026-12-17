import { CreateOrganizationForm } from "@/components/onboarding/create-organization-form";
import { OnboardingSteps } from "@/components/onboarding/onboarding-steps";

export default function OnboardingPage() {
  return (
    <>
      <OnboardingSteps current={1} />
      <CreateOrganizationForm />
    </>
  );
}
