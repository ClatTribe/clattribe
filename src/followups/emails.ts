import { batch, centres, courses, online, sections, site, whatsappLink } from "@/site/data";
import { teachers } from "@/site/teachers";
import type { FollowUpLead, NewLead } from "./database";
import { button, escapeHtml, layout, lesson, list, p, pairs } from "./layout";
import { examPlan, monthsTo } from "./schedule";

export const siteUrl = "https://clattribe.vercel.app";
const page = (path: string) => `${siteUrl}${path}`;

/** A first name that is safe to print, or nothing. People type all sorts of things into a name box. */
export function firstName(name: string): string {
  const word = name.trim().split(/\s+/)[0] ?? "";
  if (!/^\p{L}[\p{L}\p{M}'.-]{1,19}$/u.test(word) || /^(test|student|parent|user|name|lead|mr|mrs|ms|dr)\.?$/i.test(word)) return "";
  return word === word.toLowerCase() || word === word.toUpperCase() ? word[0].toUpperCase() + word.slice(1).toLowerCase() : word;
}

export type Mail = { subject: string; html: string; text: string; unsubscribe: string };

export type Form = "nlu" | "ailet" | "list" | "dates" | "gk" | "other";

/** Which form they have just filled in. */
export function askedWith(lead?: NewLead): Form {
  const entry = lead?.conversations.find((c) => c.type === "system")?.content ?? "";
  if (entry.startsWith("NLU predictor")) return "nlu";
  if (entry.startsWith("AILET predictor")) return "ailet";
  if (entry.startsWith("Exam date reminders")) return "dates";
  if (entry.startsWith("GK capsule by email")) return "gk";
  return entry.startsWith("NLU preference list") ? "list" : "other";
}

const AFTER_FORM: Record<Exclude<Form, "other">, { about: string; line: string }> = {
  nlu: {
    about: "your NLU prediction",
    line: "You used our NLU predictor. Read its result as a guide, not a promise: closing ranks move every year, and later rounds of counselling often reach further down than the first. A teacher can go through your list with you, for free.",
  },
  ailet: {
    about: "your AILET prediction",
    line: "You used our AILET predictor. Read its result as a guide, not a promise, because cutoffs move every year. AILET leads only to NLU Delhi, so most students write CLAT as well, and most of the preparation is shared.",
  },
  list: {
    about: "your NLU preference list",
    line: "You made an NLU preference list with our tool. Before you submit a real one, put the universities in the order you would truly choose them, not the order you think you can get. A teacher can check your list with you, for free.",
  },
  dates: {
    about: "your exam date reminders",
    line: `Your reminders are on. We will email you a week before each last date you picked, then three days before, the day before, and on the day. [See all the dates](${page("/air1#forms")}).`,
  },
  gk: {
    about: "your morning GK capsule",
    line: `The GK capsule will reach you from 7 am each day. [Today’s is here](${page("/gk-capsule")}), with a short passage and five questions.`,
  },
};

/** Answers a second or later enquiry. */
export function buildReply(lead: FollowUpLead, form: Form): Mail {
  const name = firstName(lead.name);
  const about = form === "other" ? null : AFTER_FORM[form];
  const unsubscribe = `${siteUrl}/api/followups/unsubscribe?t=${lead.token}`;
  const subject = about ? `${name ? `${name}, about` : "About"} ${about.about}` : `${name ? `${name}, we` : "We"} have your new enquiry`;
  return {
    subject,
    unsubscribe,
    ...layout({
      preview: "Thank you for coming back to us.",
      headline: "Good to hear from you again.",
      blocks: [
        p(name ? `Hi ${name},` : "Hello,"),
        p("Thank you for coming back to CLATutor. Our team has your new enquiry and will call or WhatsApp you about it."),
        ...(about ? [p(about.line)] : []),
        p("If you would rather not wait:"),
        list([
          `[See our courses and fees](${page("/courses")})`,
          `[Book a free one-to-one session](${page("/counselling")})`,
          `Call us on **${site.phoneDisplay}**, or reply to this email`,
        ]),
        button("Ask us on WhatsApp", whatsappLink(`Hello CLATutor, I have a question about CLAT.${name ? ` I am ${name}.` : ""}`)),
      ],
      unsubscribe,
    }),
  };
}

/** One of the ten follow-up emails, counted from 1. Facts come from src/site/data.ts, so a new fee or batch is changed there. */
export function buildEmail(lead: FollowUpLead, step: number, now = Date.now(), form: Form = "other"): Mail {
  const about = form === "other" ? null : AFTER_FORM[form];
  const name = firstName(lead.name);
  const hello = p(name ? `Hi ${name},` : "Hello,");
  const start = (named: string, unnamed: string) => (name ? named : unnamed);
  const { stage, year } = examPlan(lead.class, lead.created_at, now);
  const exam = year ? `December ${year}` : "";
  const months = year ? monthsTo(year, now) : null;
  const centre = centres.find((c) => c.name.replace("shw", "sw") === lead.centre.replace("shw", "sw"));
  const whatsapp = (label: string, ask: string) => button(label, whatsappLink(`Hello CLATutor, ${ask}${name ? ` I am ${name}.` : ""}`));
  const examsOpen = [11, 0, 1, 2, 3].includes(new Date(now).getUTCMonth());
  const unsubscribe = `${siteUrl}/api/followups/unsubscribe?t=${lead.token}`;

  const stageLine = {
    early: "You are starting early, which is the best position to be in. For now, two habits matter more than any mock: read something demanding every day, and ask what the writer is really claiming.",
    ready: `CLAT is held in December of Class 12, so yours should be in ${exam}. That is enough time to build the basics properly before timed papers begin.`,
    now: `Your CLAT should be in ${exam}, alongside your Class 12 studies. The students who manage both work to a weekly plan and sit timed tests from the start.`,
    retake: `The next CLAT you can sit should be in ${exam}. If you have already written it once, last time's paper is your best guide: begin with the section that cost you the most marks.`,
    unknown: "Which class are you in? Reply to this email with it, and we can point you to the right course.",
  }[stage];

  const mails: { subject: string; preview: string; headline: string; blocks: ReturnType<typeof p>[] }[] = [
    {
      subject: about ? start(`${name}, about ${about.about}`, `About ${about.about}`) : start(`${name}, here is where to start with CLAT`, "Here is where to start with CLAT"),
      preview: "Your enquiry has reached us. Three free things to try while you wait for our call.",
      headline: "Your enquiry has reached us.",
      blocks: [
        hello,
        p("Thank you for writing to CLATutor. We will call or WhatsApp you about your enquiry."),
        ...(about ? [p(about.line)] : []),
        p(stageLine),
        ...(stage === "retake" && examsOpen ? [p(`If you want a law seat this year, some other law schools are still taking applications. [See which exams are open](${page("/air1")}).`)] : []),
        p("While you wait, try these:"),
        list([
          `[Five practice questions](${page("/practice")}), one from each section, with every option explained`,
          `[The study portal](${page("/study-portal")}), with mocks and daily practice. Sign in with Google`,
          `[The GK capsule](${page("/gk-capsule")}), with new stories and a CLAT passage every day`,
        ]),
        ...(centre ? [p(`You asked about our ${centre.name} centre. [Open the map](${centre.map}).`)] : []),
        p("Over the next few weeks we will send you a few short emails, each with one thing you can use."),
        whatsapp("Ask us anything on WhatsApp", "I have a question about CLAT."),
      ],
    },
    {
      subject: "What a CLAT score can get you",
      preview: "Law school straight after Class 12, and the one exam people confuse with CLAT.",
      headline: "Law school, straight after Class 12.",
      blocks: [
        hello,
        p("CLAT is the entrance exam for the five-year law degrees at the National Law Universities, including NLSIU in Bangalore. You can write it while you are in Class 12."),
        list([
          "**You need 45% in Class 12**, or 40% if you are SC or ST.",
          "**There is no upper age limit** for the undergraduate exam.",
          "**NLU Delhi is separate.** It has its own exam, called AILET. Most of the preparation overlaps.",
        ]),
        lesson("Legal reasoning in one habit", [
          "CLAT gives you the rule in the passage. Your job is to apply it, even when the result feels unfair.",
          "Find each condition in the rule and check the facts against it, one at a time. **If one condition fails, the rule does not apply.**",
          "Ignore any real law you know that is not in the passage.",
        ]),
        p(`The [command centre](${page("/air1")}) shows closing ranks by university and lets you try your own score.`),
        whatsapp("Ask which universities suit me", "which law universities should I aim for?"),
      ],
    },
    {
      subject: "120 questions, 120 minutes: the CLAT paper explained",
      preview: "Where the marks are, and when a guess is worth it.",
      headline: "120 questions. 120 minutes.",
      blocks: [
        hello,
        p("Every CLAT question comes from a passage. A right answer earns 1 mark, a wrong one costs 0.25, and a skipped one costs nothing."),
        pairs(sections.map((s) => [s.name, `${s.range} questions`])),
        lesson("Should you guess?", [
          "With four options and no idea, a blind guess is worth very little: about 0.06 of a mark on average.",
          "Rule out **one** option and it rises to about 0.17. Rule out **two** and it is about 0.38.",
          "So skip when you know nothing, and guess when you can cross something out.",
        ]),
        button("Try one question from each section", page("/practice")),
      ],
    },
    {
      subject: "Who would teach you at CLATutor",
      preview: "Meet the teachers, and learn how to review a mock test.",
      headline: "Meet the people who would teach you.",
      blocks: [
        hello,
        ...(teachers.length ? [pairs(teachers.slice(0, 5).map((t) => [t.name, `${t.study}, ${t.years} years`])), p(`[See all our teachers](${page("/about")}).`)] : [p(`[Meet our teachers](${page("/about")}).`)]),
        lesson("How to review a mock", [
          "After each test, sort every wrong answer into one of four groups:",
          "**1.** I did not know it. **2.** I misread it. **3.** I was between two options. **4.** I ran out of time.",
          "Group 1 needs study. Groups 2 and 3 are habits, and they shrink once you start counting them. Group 4 means that you should choose your passages before you start.",
        ]),
        p("You can meet one of them before you decide anything. The first session is free, one to one, and by appointment."),
        button("Book a free session", page("/counselling")),
      ],
    },
    {
      subject: "What CLAT coaching costs at CLATutor",
      preview: `The online ${batch.exam} batch: the fee, and what is included.`,
      headline: "The fee, and what you get for it.",
      blocks: [
        hello,
        p(`Families often wait until the end to ask about fees, so here is ours for the **live online ${batch.exam} batch**.`),
        pairs(online.facts as [string, string][]),
        p("Classroom fees depend on the centre and course. Ask us and we will tell you."),
        p("Not sure which course fits?"),
        list(courses.map((c) => `**${c.name}.** ${c.forWhom}.`)),
        p("We never promise a rank or a seat, and you should be careful with anyone who does."),
        whatsapp("Ask about fees", "please tell me the fees for my course."),
      ],
    },
    {
      subject: start(`${name}, your free CLAT toolkit`, "Your free CLAT toolkit"),
      preview: "Everything on our site that costs nothing.",
      headline: "Four free tools, whether or not you join.",
      blocks: [
        hello,
        list([
          `[Study portal](${page("/study-portal")}): mocks and daily practice. Sign in with Google`,
          `[Command centre](${page("/air1")}): rank predictor, form dates, study plan and past papers`,
          `[GK capsule](${page("/gk-capsule")}): current affairs with the law behind each story`,
          `[Practice](${page("/practice")}): five questions with every option explained`,
        ]),
        lesson("Logical reasoning: number or rate?", [
          "“Cycle accidents rose 20% after the new lanes opened, so the lanes are dangerous.”",
          "Before you agree, ask how many people were cycling. If twice as many people ride and accidents rise by only 20%, **each rider is safer than before.**",
          "When an argument gives you a number, check whether it needed a rate.",
        ]),
        p("Stuck on a question? Ask us."),
        whatsapp("Ask a doubt", "I have a doubt in a CLAT question."),
      ],
    },
    months !== null && months >= 2
      ? {
          subject: `About ${months} months to CLAT`,
          preview: "How to divide the time you have.",
          headline: `About ${months} months to go.`,
          blocks: [
            hello,
            p(`We are counting to early ${exam}, when CLAT is usually held. The Consortium of NLUs announces the real date later.`),
            ...(months >= 7
              ? [list([
                  "**First third:** basics. Read daily, learn how each section works, and finish Class 10 maths.",
                  "**Second third:** one timed section every day and a full mock every two weeks.",
                  "**Last third:** a full mock every week, and as long reviewing it as writing it.",
                ])]
              : [list([
                  "**From now:** one full mock a week, reviewed the same day.",
                  "**Between mocks:** timed practice on your weakest section, and a little GK every day.",
                  "**Last two weeks:** revise your own mistakes. Start nothing new.",
                ])]),
            lesson("Current affairs in 15 minutes a day", [
              "For each story, write one line for each of these: **what happened, who decided it, and which law or article it touches.**",
              "Read your notes again after a week and after a month. Reading twice beats reading more.",
            ]),
            p("A teacher can fit this around your school timetable in one free session."),
            button("Book a free session", page("/counselling")),
          ],
        }
      : {
          subject: "The quiet advantage of starting now",
          preview: "What to do this year, and what can wait.",
          headline: "Start small. Start now.",
          blocks: [
            hello,
            p("CLAT is a reading exam. Speed and judgement grow slowly, so a small daily habit is worth more than a rush at the end."),
            list([
              "**Every day:** read one editorial. Say its main point in a single sentence.",
              "**Every week:** one set of reasoning questions, untimed.",
              "**Leave for later:** full mocks and long GK lists.",
            ]),
            lesson("Current affairs in 15 minutes a day", [
              "For each story, write one line for each of these: **what happened, who decided it, and which law or article it touches.**",
              "Read your notes again after a week and after a month. Reading twice beats reading more.",
            ]),
            p("A teacher can plan your first months with you in one free session."),
            button("Book a free session", page("/counselling")),
          ],
        },
    {
      subject: start(`For ${name}'s parents: is law the right choice?`, "For parents: is law the right choice?"),
      preview: "A short note to read together.",
      headline: "A note for parents.",
      blocks: [
        p("**If you are the student, please show this one to your parents.**"),
        p("Dear parent,"),
        p(`${name || "Your child"} asked us about CLAT, the entrance exam for five-year law degrees at the National Law Universities. It is a family decision, so here is what we would want to know in your place.`),
        list([
          "**School comes first.** Students need 45% in Class 12 (40% for SC and ST) to take up a seat.",
          "**It does not close other doors.** Other law schools have their own exams, and much of the preparation is the same.",
          "**Nobody can promise a seat.** Ask any institute how it finds weak areas and how it will tell you about progress.",
        ]),
        p(`You are welcome to visit a centre in Bangalore (${centres.map((c) => c.name).join(", ")}) or speak to a senior teacher by phone. It is free, and you don't have to join.`),
        whatsapp("Speak to a teacher", "I am a parent and would like to speak to a teacher."),
      ],
    },
    {
      subject: start(`${name}, are you still planning for CLAT?`, "Are you still planning for CLAT?"),
      preview: "Reply with 1, 2 or 3.",
      headline: "Still planning for CLAT?",
      blocks: [
        hello,
        p("Just reply to this email with a number:"),
        list(["**1** Yes, and I would like help with a plan", "**2** Yes, but I am preparing on my own", "**3** No, I have changed my mind"]),
        p("Any answer is fine. If it is 3, the link at the bottom stops our emails."),
        whatsapp("Answer on WhatsApp", "about my CLAT plans:"),
      ],
    },
    {
      subject: "Our last email in this series",
      preview: "Everything in one place, for when you need it.",
      headline: "This is our last email.",
      blocks: [
        hello,
        p("We don't want to crowd your inbox, so this series ends here. Keep this one for the links:"),
        list([
          `[Study portal](${page("/study-portal")}) for daily practice`,
          `[Command centre](${page("/air1")}) for ranks, forms and dates`,
          `[Courses and fees](${page("/courses")})`,
          `[Our YouTube channel](${site.youtube})`,
        ]),
        p("If you want a second opinion on your plan at any point, write or call. We wish you well with CLAT."),
        button("Book a free session", page("/counselling")),
      ],
    },
  ];
  const mail = mails[step - 1];
  return { subject: mail.subject, unsubscribe, ...layout({ ...mail, unsubscribe }) };
}

/** The note to the team about a new enquiry. Plain, because it is read on a phone between calls. */
export function newLeadAlert(lead: NewLead): Pick<Mail, "subject" | "html" | "text"> {
  const rows = [
    ["Name", lead.name || "Not given"], ["Phone", lead.phone], ["Email", lead.email], ["Class", lead.class], ["Centre", lead.centre],
    ["Exam", lead.exam], ["Source", lead.source], ["Time", new Date(lead.asked_at).toLocaleString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" })],
  ].filter(([, value]) => value);
  const said = lead.conversations.slice(0, 8).map((c) => `${c.type === "incoming" ? "They wrote: " : ""}${c.content}`);
  const call = `tel:+${lead.phone.length === 10 ? "91" : ""}${lead.phone}`;
  return {
    subject: `${lead.enquiries > 1 ? "Asked again" : "New CLAT enquiry"}: ${(lead.name || lead.phone).replace(/[\r\n]+/g, " ")}`,
    text: [...rows.map(([a, b]) => `${a}: ${b}`), "", ...said, "", `CRM: ${page("/crm")}`].join("\n"),
    html: `<div style="font:16px/1.6 Arial,sans-serif;color:#0a0a0a">${rows.map(([a, b]) => `<div><b>${a}:</b> ${escapeHtml(b)}</div>`).join("")}<p><a href="${escapeHtml(call)}">Call ${escapeHtml(lead.phone)}</a> &nbsp; <a href="${page("/crm")}">Open the CRM</a></p>${said.map((s) => `<p style="margin:0 0 8px;color:#333">${escapeHtml(s)}</p>`).join("")}</div>`,
  };
}
