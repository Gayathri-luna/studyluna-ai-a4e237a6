# Student Projects — submission, gallery and admin review

A new "Student Projects" section where students write up their own projects, keep them as drafts, submit them for review, and — once approved — see them published in a public gallery. Admins get a review desk with approve / reject / request-changes / hide controls and duplicate warnings.

## What students get

- **My Projects** (`/student-projects/mine`, sign-in required): list of their own projects with status badges, plus Create, Edit, Delete and Submit for review.
- **Project form** with every requested field: title, display name (or "Anonymous Student"), branch, year/semester, category, project type (Mini / Major / Academic / Personal Learning), problem statement, description, technologies, components, steps, expected result, final result, GitHub URL, demo video URL, project status (Idea / In Progress / Completed), visibility (Private / Unlisted / Public).
- **Uploads**: report (PDF/DOC), images and diagrams. Type and size validated before upload; files stored privately and shown through short-lived links only.
- **Submit flow**: Draft → Submitted → Under Review → Approved → Published. Students can still change visibility or delete at any time.
- **Rejection / changes requested** shows the admin's reason on the student's own project so they can fix and resubmit.

## Public gallery

- `/student-projects`: search box, filters for branch, technology, project type and project status, and sorting by Latest / Popular / Completed.
- Project cards → detail page `/student-projects/$id` with the full write-up, safe outbound links (GitHub, demo video open in a new tab, never embedded/executed), bookmark, "Helpful" vote, questions/comments, and Report.
- Only approved + published + public projects appear. Unlisted projects are reachable by direct link only; private ones only by their owner.

## Admin review desk

`/admin/projects` (admin role only): queues for Submitted, Under Review, Reported and Published. Actions: approve & publish, reject with reason, request changes with a note, hide/unpublish, mark outdated, restore, remove. Reported projects and duplicate-flagged projects surface first.

## Duplicate detection

On submit, the project is compared against existing ones: normalised title similarity, description similarity, identical GitHub URL, identical uploaded-file fingerprint, and overall content overlap. A match never auto-rejects — it records a warning on the submission, shows the student a notice, and routes the project to admin review.

## Privacy and safety

- No email, phone, address or student ID is collected or shown; the public identity is only the chosen display name or "Anonymous Student".
- All user text is sanitised and rendered as plain text — no HTML or scripts from uploads or links ever execute.
- Uploaded files live in a private bucket; only the owner and admins can read them, and public pages show images through signed links.
- Row-level rules enforce ownership: students only touch their own rows, admin-only actions are checked server-side, not in the UI.
- Loading, empty, error and retry states on every list and detail view; layout responsive from mobile to desktop.

## Technical outline

- **Migration**: `student_projects` (all fields + review_status, visibility, published flag, duplicate warning, review notes, timestamps, helpful/comment counters), `project_comments`, `project_votes`, `project_reports`, `project_files` (bucket path, mime, size, sha-256 fingerprint, kind: report/image/diagram). GRANTs + RLS on each: owner full access, `anon`/`authenticated` SELECT only where `visibility='public' and review_status='published'`, admin via existing `has_role`.
- **Storage**: private bucket `student-projects` with owner/admin-scoped policies on `storage.objects`; signed URLs for reads.
- **Server functions** (`src/lib/student-projects.functions.ts`, auth middleware): submit-for-review (runs duplicate detection), admin review actions with role check, report handling, signed-URL issuing. Public gallery reads go through a public read path with safe column projection.
- **Client**: `src/lib/student-projects.ts` (types, validation via zod, query hooks), routes `student-projects.index.tsx`, `student-projects.mine.tsx`, `student-projects.new.tsx`, `student-projects.$id.tsx`, `student-projects.$id.edit.tsx`, `admin.projects.tsx`, plus nav entries under Build and a dashboard card. Each route gets its own head metadata.
- If the backend, sign-in or storage bucket is unavailable, the pages show the concrete setup requirement instead of any placeholder or fake project data.
