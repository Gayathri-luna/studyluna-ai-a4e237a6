
## Student onboarding
- [ ] Build first-time conversational setup using existing profiles and feed preferences; preserve returning-user navigation and profile editing.

## Platform upgrade audit
- [ ] Analyze the current application and recommend a phased student-platform upgrade without implementing features.

## Simple student experience
- [ ] Apply light page palettes, clearer type and spacious cards without removing features.
- [ ] Add Home, Student Hub, Categories and Settings bottom navigation and working pages.
- [ ] Verify page navigation, mobile readability, and intentional public roadmap security.

## Premium cosmic visual refresh
- [ ] Apply a cinematic dark cosmic design system, compact homepage, and accessible motion while preserving existing routes and features.

## Galaxy dashboard request
- Dashboard work below is deferred until the user requests it; the current task is homepage-only.
- [ ] Build the requested sidebar dashboard layout after the active homepage-only redesign.
- [ ] Add a dark animated galaxy theme with the existing logo.
- [ ] Add founder-controlled daily live themes and student-selectable branch wallpapers, using real NASA-style imagery only when properly sourced.

## Homepage menu and animation
- [x] Place the menu icon on the left and animate opening and closing.
- [x] Make learning-loop and project cards open existing pages.
- [x] Animate homepage sections while respecting reduced motion.
- [x] Verify menu navigation and homepage rendering (menu and project links passed, no overflow or runtime errors; build OK).

## Smart student feed
- [ ] Extend `/smart-feed` into a student dashboard with profile setup, ranked/searchable opportunities, saved items, application tracking, and deadline reminders.
- [x] Replace sample podcasts with four official CEO/founder and tech audio episodes; verified playback, single-episode audio, category navigation and mobile readability.
- [ ] Send new leads to Slack — blocked: Slack connection declined; no lead submission form exists, so the user must identify the intended form and channel.
- [x] Add and verify the shared notification bell, branch-filtered newest-first night-sky list, unread count, and individual/all-read actions; signed-in read status persisted after reload.
- [x] Extend existing profile, opportunity, notification and bookmark data; add student preferences, skills, podcasts and safe source verification.
- [x] Build consent-based onboarding, the personalized feed, bell/read tracking, and admin listing management.
- [x] Replace sample opportunities with real internships, hackathons and competitions, and post a live alert for each one.
- [ ] Verify ranking, filters, reminders, mobile layout, access rules and all new navigation.

## Selected security findings
- [x] Prevent cross-owner project-file fingerprints from creating false duplicate warnings; database policy and focused tests verified.
- [x] Fail closed on paid image generation while checkout is inactive; require sign-in before generating AI roadmaps.
