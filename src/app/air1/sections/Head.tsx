"use client";

import { createContext, useContext, type ReactNode } from "react";

/** False when public/team is missing, so the page still works without the teachers' photos. */
export const TeamPhotos = createContext(false);

export function People({ ids }: { ids: number[] }) {
  if (!useContext(TeamPhotos)) return null;
  return (
    <div className="a-people" aria-hidden="true">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      {ids.map((n) => <img key={n} src={`/team/${n}-portrait.webp`} alt="" width={480} height={576} />)}
    </div>
  );
}

export default function Head({ title, lead, people }: { title: string; lead?: ReactNode; people: number[] }) {
  return (
    <div className="a-head">
      <div className="a-head-text">
        <h1>{title}</h1>
        {lead && <p className="a-lead">{lead}</p>}
      </div>
      <People ids={people} />
    </div>
  );
}
