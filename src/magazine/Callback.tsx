"use client";
import { useState } from "react";
import CallbackForm from "@/pranab/CallbackForm";

/* The enquiry form inside an article. The article's title tells CLATutor what the reader was thinking about. */
export default function Callback({ about }: { about: string }) {
  const [name, setName] = useState<string | null>(null);
  return (
    <aside className="mg-callback pr" aria-label="Free counselling">
      {name === null ? (
        <>
          <h2>Talk it over with a teacher</h2>
          <p>Leave your number for a free counselling session with a senior CLATutor teacher.</p>
          <CallbackForm form={`Magazine: ${about}`.slice(0, 120)} button="Ask for a call" onSaved={setName} />
        </>
      ) : (
        <div role="status">
          <h2>{name ? `Thank you, ${name}` : "Thank you"}</h2>
          <p>Your number is saved. CLATutor will call or WhatsApp you to fix a time.</p>
        </div>
      )}
    </aside>
  );
}
