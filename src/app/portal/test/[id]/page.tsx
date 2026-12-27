import type { Metadata } from "next";
import { notFound } from "next/navigation";
import TestRunner from "@/portal/components/TestRunner";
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

export default async function TestPage({ params }: Props) {
  const test = getTest((await params).id);
  if (!test) notFound();
  return <TestRunner test={test} />;
}
