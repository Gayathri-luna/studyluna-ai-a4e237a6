# StudyLuna AI student-first homepage and dashboard

## Scope
- Keep the public homepage as the welcoming “Your Learning Universe” introduction for new visitors.
- Use the supplied sidebar sketch as the signed-in student’s first learning screen, adapted into a polished student dashboard rather than replacing the public introduction.
- Preserve StudyLuna.ai tutor, exam preparation, courses, projects, careers, admin tools, stored data, and existing URLs.
- The uploaded image is blank and will not be embedded; the written layout is the source of truth.

## Homepage experience
- Add a homepage-only minimal navigation with StudyLuna AI, Home, AI Learning, Courses, Projects, Skills, Careers, Sign In, and Get Started.
- Build an immersive first view around “Your Learning Universe.”, “Learn smarter. Prepare better. Build your future.”, a short education-focused introduction, and Start Learning / Explore StudyLuna actions.
- Use the existing realistic daily galaxy system as a subtle background with slow stars and restrained movement, keeping all text highly readable.
- Include a compact time-based greeting and daily educational thought.
- Add six focused learning possibilities: AI Learning, Exam Preparation, Courses, Student Projects, Skills, and Career Paths.
- Add a realistic “Ask. Learn. Understand.” StudyLuna.ai preview with a sample transistor question and Simple Explanation, Example, Diagram, and Practice choices.
- Add the branch and skill explorer, covering the requested engineering and technology paths.
- Make Learn → Practice → Build → Grow the strongest visual story on the page.
- Add the student-project preview with Smart Dustbin, Solar Charger, and Hostel App examples, without creating fake submitted projects or changing the project system.
- Add career discovery for AI, embedded systems, data science, cybersecurity, robotics, and web development.
- Finish with “Your learning journey starts here.” and a clear Start Learning with StudyLuna action.

## Signed-in student first screen
- Build the written dashboard layout with a compact top bar for StudyLuna AI, search, and profile.
- Add a desktop sidebar for Dashboard, AI Tutor, Exam Prep, Courses, Student Projects, Flashcards, Quizzes, Career Skills, Health Education, New & Updated, Feedback, and Settings.
- Collapse the sidebar into an accessible mobile navigation so the learning area remains spacious on phones.
- Show the time-aware greeting and “What do you want to learn today?” as the main welcome.
- Add the StudyLuna.ai question box with Upload, Image, PDF, and Generate shortcuts, linking into existing working tools instead of duplicating them.
- Add Quick Learning Tools for Quiz, Flashcards, and Study Plan.
- Add Latest Updates for new courses and skills, using existing content and clear empty states rather than fake activity.
- Make signed-in student needs the priority: continue learning, weak topic, recommended next topic, and current study-plan task can appear when real profile/activity data exists.

## Visual and responsive direction
- Keep StudyLuna’s current identity, colors, logo, galaxy background, and student-first tone.
- Use a calm premium space aesthetic without grids, decorative lines, excessive neon, generic robots, stock imagery, or feature overload.
- Create deliberate desktop, tablet, and mobile layouts rather than shrinking the desktop page; prioritize the headline, actions, StudyLuna.ai preview, and core learning options on mobile.
- Keep motion lightweight and honor reduced-motion settings.

## Verification
- Compare the finished page with the current homepage so existing working behavior is preserved while the full new homepage experience is added.
- Confirm every homepage link reaches an existing page and the AI question hand-off still works.
- Check public homepage and signed-in dashboard on desktop, tablet, and mobile, including light/dark appearance, readability, reduced motion, and overflow.
- Confirm search, profile, sidebar destinations, upload/create shortcuts, quick tools, and personalised recommendations behave correctly.
- Confirm unrelated internal pages were not redesigned and the current build remains error-free.

## Technical details
- Update the public homepage and existing dashboard routes, with small focused presentation components where useful.
- Reuse semantic design tokens, existing motion helpers, the daily galaxy background, authentication state, and current routes.
- Read personalised dashboard items from the existing learning profile, topic progress, and study-plan foundation; show an honest new-student state when no activity exists.
- Give the homepage its own complete title, description, Open Graph metadata, and Twitter card metadata.
