export function isPublicDuplicateCandidate(project: {
  review_status?: string | null;
  visibility?: string | null;
}): boolean {
  return (
    project.review_status === "published" &&
    (project.visibility === "public" || project.visibility === "unlisted")
  );
}

export function isProjectFileOwnedByProject(
  file: { project_id: string; user_id: string },
  projectOwners: ReadonlyMap<string, string>,
): boolean {
  return projectOwners.get(file.project_id) === file.user_id;
}
