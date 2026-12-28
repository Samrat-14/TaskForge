import type { BoardStatus } from "@/lib/statuses";

type Template = {
  title: string;
  description: string;
  client: string;
  statuses: BoardStatus[];
  tasks: { title: string; statusKey: string }[];
};

export const TEMPLATE_KEYS = ["agency", "product", "empty"] as const;

export type TemplateKey = (typeof TEMPLATE_KEYS)[number];

export const TEMPLATES: Record<TemplateKey, Template> = {
  agency: {
    title: "Client project",
    description: "Kickoff → Building → Client review → Done, with 3 starter tasks",
    client: "Your first client",
    statuses: [
      { key: "kickoff", name: "Kickoff", color: "#A1A1AA" },
      { key: "build", name: "Building", color: "#2563EB" },
      { key: "client", name: "Client review", color: "#9333EA" },
      { key: "done", name: "Done", color: "#16A34A" },
    ],
    tasks: [
      { title: "Kickoff call and scope sign-off", statusKey: "kickoff" },
      { title: "Collect brand assets and logins", statusKey: "kickoff" },
      { title: "Set up staging site", statusKey: "build" },
    ],
  },
  product: {
    title: "Product roadmap",
    description: "Backlog → Building → QA → Shipped, with 3 starter tasks",
    client: "Internal",
    statuses: [
      { key: "backlog", name: "Backlog", color: "#A1A1AA" },
      { key: "build", name: "Building", color: "#2563EB" },
      { key: "qa", name: "QA", color: "#9333EA" },
      { key: "shipped", name: "Shipped", color: "#16A34A" },
    ],
    tasks: [
      { title: "Define v1 scope", statusKey: "backlog" },
      { title: "Set up CI and preview deploys", statusKey: "build" },
      { title: "Design onboarding flow", statusKey: "backlog" },
    ],
  },
  empty: {
    title: "Start empty",
    description: "No projects yet. You can add one from the dashboard.",
    client: "",
    statuses: [],
    tasks: [],
  },
};
