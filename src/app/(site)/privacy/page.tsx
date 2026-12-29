import type { Metadata } from "next";
import { site } from "@/site/data";

export const metadata: Metadata = {
  title: "Privacy policy",
  description: "What the CLATutor website and study portal collect, why, and how to have it removed.",
};

const contact = (
  <>
    <a href={`mailto:${site.email}`}>{site.email}</a> or{" "}
    <a href={`tel:+91${site.phone}`}>{site.phoneDisplay}</a>
  </>
);

export default function PrivacyPage() {
  return (
    <>
      <section className="ct-pagehead">
        <div className="ct-wrap">
          <h1>Privacy <em>policy</em></h1>
          <p>What we collect on this website and in the study portal, and why. Last updated 29 December 2026.</p>
        </div>
      </section>
      <section className="ct-section">
        <div className="ct-wrap ct-policy">
          <h2>What we collect</h2>
          <ul>
            <li>
              <strong>When you enquire:</strong> your name, phone number, and any email, class, exam, centre or
              question you give us in a form or in the chat. We also note the page you came from.
            </li>
            <li>
              <strong>When you join the study portal:</strong> your name, email, phone number, city, date of birth,
              gender, class, school, admission category, target exams and year, and your parent or guardian&apos;s
              name and phone number. We also keep what you do there, such as test answers, scores, progress and attendance. Passwords are stored in a
              protected form that we cannot read.
            </li>
            <li>
              <strong>When you visit:</strong> usage information such as pages viewed and device type, collected
              with cookies and similar tools from Google and Vercel. Your browser also remembers some choices and progress.
            </li>
          </ul>

          <h2>Signing in with Google</h2>
          <p>
            If you choose Continue with Google, Google shares your name, email address and profile picture with us.
            We use them only to create your account, sign you in and show your name in the portal. We do not get your
            Google password, and we do not ask for access to your Gmail, Drive or contacts. We do not sell this
            information or use it for advertising.
          </p>

          <h2>How we use it</h2>
          <ul>
            <li>To answer your enquiry and tell you about CLATutor courses by phone, email or WhatsApp.</li>
            <li>To run your account, tests, classes and progress reports.</li>
            <li>To keep the website working, and to learn which pages are useful.</li>
          </ul>

          <h2>Who handles it</h2>
          <p>
            Our team and teachers see what they need to help you. We also use companies that run
            parts of the service for us: Supabase (database and sign-in), Vercel (hosting), Google (sign-in, email,
            analytics and AI help in the portal), Anthropic (AI replies in the chat) and Bird (WhatsApp messages).
            Some of them store or process information outside India. We do not sell your information.
          </p>

          <h2>Students under 18</h2>
          <p>
            Please use this website and the study portal with a parent or guardian’s permission. A parent or guardian can
            contact us to see, correct or delete a student’s information.
          </p>

          <h2>Your choices</h2>
          <p>
            You can ask to see, correct or delete your information, or ask us to stop contacting you, at any time.
            Write to or call {contact}. You can also remove our access from your Google Account settings.
          </p>
        </div>
      </section>
    </>
  );
}
