# The daily GK capsule

One file per day, named `YYYY-MM-DD.json` for the day students read it in India. The page at `/gk-capsule` shows the newest file as today's capsule, and the 7 am email is built from the file for that date. The page is built when the site is deployed, so a new file goes live with a merge to `master`. A file merged the evening before stays hidden until its own day begins in India.

`npm run check:gk` checks the format. It also runs before every build, so a broken file stops the build and the last good site stays up.

## Making a day's capsule

1. Read the last seven files, so that nothing is repeated.
2. Search the news of the day before the capsule, late enough in the evening that the day's news is out. Students must find something new every morning. Pick four or five stories that CLAT could build a passage on: Supreme Court and High Court rulings, Parliament, the Constitution, treaties and world bodies, the economy, the environment, major awards and appointments. Leave out crime, gossip, party politics and anything without law or background behind it. On a quiet day a story may be from the day before that, never older: the check refuses it. Look at courts, Parliament, the RBI, sport, awards and the UN before calling a day quiet. The date on a story is the day the thing happened, not the day it was reported.
3. Open at least two independent reports for each story, and the court's or ministry's own page when there is one. Every name, number and date must match in both. Leave out what does not, or say that reports differ.
4. Check the static part too (article numbers, case names and years, schedules, treaty dates) against a source, never from memory.
5. If a fact cannot be confirmed, drop the story. Three sound stories beat four. If there are not three, search again wider before giving up: a missed day leaves the page on the last capsule.

## Writing it

- Plain English for a Class 11 student. Short sentences. No long dashes, no formatting marks.
- Stay neutral on parties, religions and communities. Say "held", "said" or "according to reports" where that is what is known. A bill passed by one House is not yet law.
- `what` is the news. `behind` is the static knowledge a question would really test. `q` and `a` make the flashcard.
- `must: true` marks the one or two stories that matter most.
- The passage is our own writing, never copied from a report, on one of the day's stories. Quote only words that the source itself quotes.
- The five questions follow CLAT: they use the law and background around the story, with one clearly right option. Each must make sense alone, because the weekly quiz shows it without the passage. Spread the right answers across the four positions.

Then read the finished file once more as a doubtful editor, with the sources open, and fix or cut anything they do not support.

## Recording it

`scripts/record-gk.mjs` runs before every build and records each story in this folder: the title, `what` and `behind`, read by one Indian English voice from Google Cloud Text-to-Speech. It needs `GOOGLE_TTS_API_KEY` in Vercel. There is nothing to do by hand: changing a story's words records it again, and recordings the live site already has are copied, not paid for again. One build sends Google at most 20,000 characters. The Listen button shows only on stories that have a recording, and "Listen to all of it" only when the whole day has them, so check the build log line "GK recordings" if a button is missing.
