import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/lib/data";
import { ProjectDetailClient } from "@/components/public/ProjectDetailClient";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { project, settings } = await getProjectBySlug(slug);

  if (!project) {
    return { title: `Project Not Found — ${settings.site_title}` };
  }

  return {
    title: `${project.title} — ${settings.site_title}`,
    description: project.description,
  };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { project, prevProject, nextProject, profile, settings } =
    await getProjectBySlug(slug);

  if (!project) {
    notFound();
  }

  return (
    <ProjectDetailClient
      project={project}
      prevProject={prevProject}
      nextProject={nextProject}
      profile={profile}
      settings={settings}
    />
  );
}
