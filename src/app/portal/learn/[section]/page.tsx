import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import MarkRead from "@/portal/components/MarkRead";
import TestList from "@/portal/components/TestList";
import { SECTIONS, SECTION_BY_ID, isSectionId } from "@/portal/content/exam";
import { NOTES } from "@/portal/content/notes";
import { TEST_SUMMARIES } from "@/portal/content/tests";

type Props = { params: Promise<{ section: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return SECTIONS.map((s) => ({ section: s.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { section } = await params;
  return isSectionId(section) ? { title: SECTION_BY_ID[section].name } : {};
}

export default async function SectionPage({ params }: Props) {
  const { section } = await params;
  if (!isSectionId(section)) notFound();
  const info = SECTION_BY_ID[section];
  const note = NOTES[section];
  return (
    <>
      <header className="pt-bleed pt-head">
        <Link href="/portal/learn" className="pt-back">
          <ArrowLeft size={16} aria-hidden /> All sections
        </Link>
        <h1>{info.name}</h1>
        <p className="pt-lead">
          {info.range} questions, about {info.share}% of the paper. {info.summary}
        </p>
      </header>
      <article className="pt-note pt-paper">
        <h2>{note.title}</h2>
        <p>
          <mark>{note.intro}</mark>
        </p>
        {note.blocks.map((block) => (
          <section key={block.heading}>
            <h3>{block.heading}</h3>
            <ul>
              {block.points.map((point) => (
                <li key={point.lead}>
                  <b>{point.lead}</b> {point.text}
                </li>
              ))}
            </ul>
          </section>
        ))}
        <MarkRead section={section} />
      </article>
      <section className="pt-block">
        <h2>Drills</h2>
        <TestList tests={TEST_SUMMARIES.filter((t) => t.section === section)} />
      </section>
    </>
  );
}
