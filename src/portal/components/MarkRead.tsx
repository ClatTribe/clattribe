"use client";

import { Check } from "lucide-react";
import type { SectionId } from "../content/types";
import { markNoteRead, usePortal } from "../lib/store";

export default function MarkRead({ section }: { section: SectionId }) {
  const read = Boolean(usePortal().notesRead[section]);
  return (
    <button className="pt-btn pt-btn-quiet" aria-pressed={read} onClick={() => markNoteRead(section)}>
      {read ? (
        <>
          <Check size={16} aria-hidden /> Read
        </>
      ) : (
        "Mark as read"
      )}
    </button>
  );
}
