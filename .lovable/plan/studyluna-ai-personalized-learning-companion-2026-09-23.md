# StudyLuna AI — personalized learning companion

Keep the current StudyLuna look, pages, chat and saved conversations. Everything below is added on top of what already exists.

## 1. Student learning profile
A short, optional profile students fill once (and can edit any time): branch, academic year, current subjects, learning level, career interests. Stored in their account, no personal contact details.
StudyLuna.ai reads this profile on every question, so answers match their branch, year and level without the student re-explaining.

## 2. Smart answers with the right learning formats
After each answer, StudyLuna suggests only the formats that actually fit the question — simple explanation, detailed explanation, example, diagram description, step-by-step solution, quiz, flashcards, mind map, handwritten-style notes, study plan, audio explanation, videos, trusted external resources.
Example: "Explain BJT amplifier" offers explanation, circuit diagram, formulas, example, flashcards, practice questions, mind map and exam notes as one-tap follow-ups instead of separate tools to hunt for.

## 3. Topic progress tracking
Every topic a student studies gets a state: Not started → Learning → Practising → Weak → Strong → Mastered.
Progress updates when they take a quiz, practise, or mark a topic themselves. Used to recommend what to learn next, e.g. "Boolean Algebra is strong, K-map practice is still weak — try these 5 problems."

## 4. Handwritten-style notes from uploads
Uploads already supported (images, PDFs, documents, lecture notes, syllabus) turn into structured notes: definitions, headings, diagram descriptions, formulas, examples, important points, plus 2-mark, 8-mark and 16-mark answers. Length choice: short, medium, detailed.

## 5. Personal knowledge map
A visual map per subject showing the journey with progress marks and missing prerequisites, and a clear "learn this next" suggestion.

## 6. Study planner
StudyLuna generates daily plans, exam revision plans, subject plans and skill plans. Missed tasks are rescheduled automatically instead of piling up.

## 7. Project assistant
Inside the chat and the Student Projects area: project ideas, problem statement, technology choice, documentation, README, presentation content, project explanation, resume line, improvement suggestions.

## 8. Daily personalised briefing
On the dashboard: Today's learning, recommended topic, continue learning, weak topic, practice task, useful resource and career connection — all driven by the student's real activity, with a clear first-time state for new students.

## Build order
1. Profile + topic progress storage and the student profile screen.
2. Smart answer formats and the automatic tool suggestions in chat.
3. Handwritten-style notes from uploads with short/medium/detailed.
4. Knowledge map and next-topic recommendations.
5. Study planner with adaptive rescheduling.
6. Project assistant helpers.
7. Dashboard daily briefing.

## Technical notes
- New Cloud tables: `student_profiles`, `topic_progress`, `study_plans` / `study_plan_tasks`, all with row-level security so a student only reads and writes their own rows, plus GRANTs.
- Profile and progress are loaded server-side and injected into the existing chat system prompt in `src/routes/api/chat.ts`; the model stays `openai/gpt-6-astra`.
- Format suggestions reuse the existing `CREATE_PROMPTS` / `runCreate()` machinery in `src/routes/luna-ai.$threadId.tsx`; new ones added rather than replacing the "+" menu.
- Notes, plans, and project helpers are new server functions in `src/lib/*.functions.ts`; no new chatbot surface.
- Knowledge map built from existing subject data in `src/data/subjects.ts` joined to `topic_progress`.
- Privacy unchanged: no persistent personal profile beyond the academic fields the student enters, and the existing notice stays.

## Honest limits
- Diagrams are described in text plus the existing image generation; no new drawing engine.
- Audio explanations use the existing audio generation; video stays marked "Soon".
