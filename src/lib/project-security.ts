export function isPublicDuplicateCandidate(project: {
  review_status?: string | null;
  visibility?: string | null;
}): boolean {
  return (
    project.review_status === "published" &&
    (project.visibility === "public" || project.visibility === "unlisted")
  );
}