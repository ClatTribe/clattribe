import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Report from "@/portal/components/Report";
import { TESTS, getTest } from "@/portal/content/tests";

type Props = { params: Promise<{ id: string }> };

export const dynamicParams = false;

export function generateStaticParams() {
  return TESTS.map((t) => ({ id: t.id }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const test = getTest((await params).id);
  return test ? { title: test.title } : {};
}

export default async function ReportPage({ params }: Props) {
  const test = getTest((await params).id);
  if (!test) notFound();
  return <Report test={test} />;
}
