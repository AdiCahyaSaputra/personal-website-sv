import { error } from "@sveltejs/kit";
import { findProjectBySlug, PROJECTS } from "$lib/constants/projects";
import type { PageLoad } from "./$types";

export const load: PageLoad = ({ params }) => {
  const project = findProjectBySlug(params.slug);

  if (!project) {
    error(404, "Project not found");
  }

  const currentIndex = PROJECTS.findIndex((item) => item.slug === project.slug);
  const nextProject = PROJECTS[(currentIndex + 1) % PROJECTS.length];

  return {
    project,
    nextProject,
  };
};
