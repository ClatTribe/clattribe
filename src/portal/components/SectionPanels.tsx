"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowRight } from "lucide-react";
import type { SectionId } from "../content/types";

export interface SectionPanel {
  id: SectionId;
  name: string;
  short: string;
  share: number;
  summary: string;
  detail: string;
}

/** The paper cut into its five sections, each as wide as its share of the marks. Pointing at one opens it. */
export default function SectionPanels({ sections }: { sections: SectionPanel[] }) {
  const [open, setOpen] = useState<SectionId>("legal");
  return (
    <ul className="pt-panels">
      {sections.map((s) => (
        <li key={s.id} data-open={s.id === open || undefined} style={{ flexGrow: s.id === open ? 90 : s.share }}>
          <Link href={`/portal/learn/${s.id}`} onPointerEnter={() => setOpen(s.id)} onFocus={() => setOpen(s.id)}>
            <b>{s.share}%</b>
            <span className="pt-panel-short" aria-hidden>
              {s.short}
            </span>
            <span className="pt-panel-full">
              <strong>{s.name}</strong>
              <span>{s.summary}</span>
              <em>
                {s.detail} <ArrowRight size={18} aria-hidden />
              </em>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}
