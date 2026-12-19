import { FolderIcon, SearchIcon } from "lucide-react";
import Link from "next/link";

// import { EmptyState } from "@/components/empty-state";
// import { NewProjectDialog } from "@/components/projects/new-project-dialog";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectsTable } from "@/components/projects/projects-table";
import { Button } from "@/components/ui/button";
import { getMembership, getOrganizationOwner, ROLE_LABELS } from "@/lib/organizations";
import { can } from "@/lib/permissions";
import { countActiveProjects, getProjectOwners, getProjects } from "@/lib/projects";

export default async function ProjectsPage({
  params,
  searchParams,
}: PageProps<"/[orgSlug]/projects">) {
  const { orgSlug } = await params;
  const { q, status, owner, new: openNew } = await searchParams;
  const { organization, role } = await getMembership(orgSlug);
  // const organizationOwner = await getOrganizationOwner(organization.id);

  const projects = await getProjects(organization.id, {
    query: typeof q === "string" ? q : undefined,
    status: typeof status === "string" ? status : undefined,
    owner: typeof owner === "string" ? owner : undefined,
  });
  const activeCount = await countActiveProjects(organization.id);
  const owners = await getProjectOwners(organization.id);

  return (
    <div className="mx-auto flex max-w-7xl flex-col gap-5 p-6 max-[820px]:gap-4 max-[820px]:p-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-xl leading-tight font-semibold tracking-[-0.015em]">Projects</h1>
          <p className="mt-0.5 text-muted-foreground">
            {activeCount} active projects in {organization.name}
          </p>
        </div>
        {/* <NewProjectDialog
          orgSlug={orgSlug}
          allowed={can(role, { project: ["create"] })}
          defaultOpen={openNew === "1"}
          organizationName={organization.name}
          roleLabel={roleLabels[role]}
          owner={organizationOwner}
        /> */}
      </div>
      <ProjectFilters owners={owners} />
      <section className="rounded-lg border border-border bg-card shadow-xs">
        {
          // activeCount === 0 && !status ? (
          //   <EmptyState
          //     icon={<FolderIcon />}
          //     title={`No projects in ${organization.name} yet`}
          //     body="Create a project for each client or product. Every project gets a board with its own statuses."
          //     className="py-20"
          //   >
          //     <NewProjectDialog
          //       orgSlug={orgSlug}
          //       allowed={can(role, { project: ["create"] })}
          //       defaultOpen={false}
          //       organizationName={organization.name}
          //       roleLabel={roleLabels[role]}
          //       owner={organizationOwner}
          //       label="Create project"
          //     />
          //     <Button asChild variant="outline" className="h-9 px-3.5">
          //       <Link href={`/${orgSlug}/team`}>Invite teammates</Link>
          //     </Button>
          //   </EmptyState>
          // ) :
          projects.length > 0 ? (
            <ProjectsTable
              orgSlug={orgSlug}
              projects={projects}
              // canEdit={can(role, { project: ["update"] })}
              // canArchive={can(role, { project: ["archive"] })}
            />
          ) : (
            // <EmptyState
            //   icon={<SearchIcon />}
            //   title="No projects match"
            //   body="Try a different search or clear the filters."
            //   className="py-10"
            // />
            <div className="flex flex-col items-center gap-1.5 px-6 py-10 text-center">
              <h3 className="text-sm font-semibold">No projects match</h3>
              <p className="max-w-95 text-muted-foreground">
                Try a different search or clear the filters.
              </p>
            </div>
          )
        }
      </section>
    </div>
  );
}
