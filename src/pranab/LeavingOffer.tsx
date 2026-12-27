"use client";
import { useEffect, useRef, useState } from "react";
import { batch } from "@/site/data";
import CallbackForm from "./CallbackForm";
import { hasSavedLead } from "./save";

const SEEN = "clatutor_offer_seen";
const WEEK = 7 * 86_400_000;

function mayShow() {
  try {
    return !hasSavedLead() && Date.now() - Number(localStorage.getItem(SEEN) ?? 0) > WEEK && !document.querySelector(".pr-panel, dialog[open]");
  } catch {
    return false;
  }
}

/* One offer a week, to someone about to leave without an enquiry: when the mouse heads for the tab bar
   on a computer, and after 50 seconds and half the page on a phone. */
export default function LeavingOffer() {
  const dialog = useRef<HTMLDialogElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const start = Date.now();
    let timer: ReturnType<typeof setTimeout>;
    const show = () => {
      if (!mayShow()) return;
      localStorage.setItem(SEEN, String(Date.now()));
      dialog.current?.showModal();
      title.current?.focus();
    };
    const leaving = (e: MouseEvent) => {
      if (!e.relatedTarget && e.clientY <= 0 && Date.now() - start > 15_000) show();
    };
    const halfway = () => {
      const page = document.documentElement;
      if ((page.scrollTop + innerHeight) / page.scrollHeight > 0.5) show();
      else timer = setTimeout(halfway, 5000);
    };
    if (matchMedia("(pointer: coarse)").matches) timer = setTimeout(halfway, 50_000);
    else document.addEventListener("mouseout", leaving);
    return () => {
      clearTimeout(timer);
      document.removeEventListener("mouseout", leaving);
    };
  }, []);

  const close = () => dialog.current?.close();
  return (
    <dialog ref={dialog} className="pr-offer" aria-labelledby="pr-offer-title" onClick={(e) => e.target === e.currentTarget && close()}>
      <div>
        <button type="button" className="pr-close" onClick={close} aria-label="Close">×</button>
        {saved ? (
          <>
            <h2 id="pr-offer-title">Your number is saved</h2>
            <p>CLATutor will call or WhatsApp you to fix a time.</p>
            <button type="button" className="pr-offer-done" onClick={close}>Back to the site</button>
          </>
        ) : (
          <>
            <h2 id="pr-offer-title" ref={title} tabIndex={-1}>Plan your {batch.exam} with a teacher</h2>
            <p>A free one-to-one session. Leave your number and CLATutor will call to fix a time.</p>
            <CallbackForm form="Call-back offer" button="Call me back" onSaved={() => setSaved(true)} />
          </>
        )}
      </div>
    </dialog>
  );
}
