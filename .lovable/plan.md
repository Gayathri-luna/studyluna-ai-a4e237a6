# Smart Notifications & Opportunities

Build a student-first personalized feed on the existing StudyLuna foundation. Keep existing URLs, the global light design, and current opportunities/notifications intact; offer a feed-scoped dark mode.

## What students get
- A bell with an unread count and a newest-first dropdown. Students can open a notification, mark it read, or mark all read.
- A new Smart Feed with For You, Nearby, and Global views; category filters; ranking based on branch, skills/interests, location and deadline; and a short “Why recommended” explanation on each item.
- Opportunity cards for existing approved listings, with days-left, source verification, Save/Apply/Share, and relevant skill gaps. Add skill/career/profile-building suggestions, student updates, and an in-app audio player for admin-curated podcasts.
- A short, skippable, multi-step first-time setup for education/branch/year, skills, interests/career goal, categories, digest frequency, and language (English/Telugu/Hindi). Keep manual location available; only request device location after an explicit choice. Provide an easy way to clear feed preferences and saved feed data.
- A role-checked admin area for creating and managing opportunities, notifications, skill entries, podcasts, and source verification. RLS remains the authority.

## Data and matching
- Reuse Supabase Auth as the user identity and reuse `profiles`, `student_profiles`, `opportunities`, `notifications`, `notification_reads`, and `bookmarks`; do not create a duplicate users table.
- Add an owner-only feed-preferences table, an admin-managed skills catalog plus owner-only selected skills, and an admin-managed podcasts table. Add only additive fields needed for required skills, location distance and source verification on existing opportunity/notification records.
- Rank deterministically from branch match, skill overlap/gap, selected interests/career goal, city/state or consented approximate device location, and deadline urgency. Never infer student data not provided.
- Show the verified badge only for admin-verified source URLs. Sample/demo rows remain clearly labeled and unverified; do not fabricate live listings or podcast audio.
- The digest is an in-app daily summary using current data and chosen preferences. Deadline reminders are in-app and browser-permission-based while the site is open; no email, SMS, or reliable closed-browser push delivery is configured.

## Technical details
- Add `/smart-feed` and `/admin/smart-feed` as TanStack routes; add the feed and bell to existing shared navigation without removing current destinations.
- Use existing generated Supabase client, auth and admin-role checks. Apply all schema updates through the Lovable Database migration tool, explicit grants, RLS and least-privilege policies. Use existing bookmarks rather than a parallel save system.
- Reuse existing approved opportunities and five seeded notification/opportunity examples. Add only truthful sample skill catalog entries; podcasts stay empty until an administrator adds a real audio source.
- Add focused tests for the feed score and location/skill matching rules, then verify the bell/read flow, profile setup, filters, Save/Apply/Share, audio-player empty/populated states, admin denial, and mobile layout.

## Not included
- No global redesign, user tracking/advertising, automatic precise-location storage, invented verified sources, fabricated podcast media, or guaranteed background push/email delivery.
