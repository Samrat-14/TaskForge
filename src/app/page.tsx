import Image from "next/image";

export default function Home() {
  return (
    <main className="flex min-h-svh flex-col items-center justify-center gap-2 p-6">
      <span className="rounded-sm bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary-text">
        Coming soon
      </span>
      <h1 className="text-2xl font-semibold">TaskForge</h1>
      <p className="text-muted-foreground">
        Projects, roles and billing for every team you work with.
      </p>
    </main>
  );
}
