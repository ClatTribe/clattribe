# CLATutor Study Portal

Student portal for CLAT. Next.js 16 (pages router), React 19, Supabase. The owner runs everything alone and is not technical: simple English, short messages, copy-paste commands.

## Rules
1. Tell the owner before fixing, uploading or making anything live. Show a preview first.
2. Never run any git command, not even git status. Give the owner the commands.
3. Security first. A question that reaches a student's browser before it is answered carries no right option, answer or solution. New question screens go through `lib/hideAnswers.js` or `lib/trainerSets.js`. Never import a question bank file from `components/` or `pages/` (except `pages/api`).
4. Never ask for a password or key in chat and never print one. Key names are in `.env.example`; the owner types values in Vercel.
5. Check every change at 390, 820 and 1440 px wide and show screenshots.
6. Tell the owner new ideas at once. Keep one pending list.
7. No em dashes. No names of other coaching companies. No copied questions.
8. This portal shares nothing with any other portal. `python3 scripts/check-separate.py` must say ALL CLEAR before every push.
9. `lib/myTest.js` OPEN_FOR_STUDENTS stays false until the owner says so.

## One place for each setting
- `lib/exam.js`: exam date, sections, questions, marks, minutes, target years. CLAT 2028 date and pattern are expected, not official.
- `lib/brand.js`: name, phone, email, links, address. `styles/globals.css` and `tailwind.config.js`: colours.
- `lib/allIndia.js`: All-India mock dates. `lib/paperCutoffs.js`: official NLU cut-offs only. Both empty until approved.
- `NEXT_PUBLIC_BASE_PATH`: `/study-portal` on the website, empty on the portal's own address.

## How parts work
- Exam screen: `components/ExamPlayer.js`. A stem of 700 letters or more is split: passage left, question right. The passage keeps its place while the student moves through its questions, so every question of a set must start with exactly the same passage HTML. Phones have a "Full passage" button.
- Options are plain text, never HTML. Every `<Button color="primary">` is yellow with black text.
- Daily trainers answer "Coming soon" while their bank files are empty.
- Build: `npm install`, then `npm run build`.
