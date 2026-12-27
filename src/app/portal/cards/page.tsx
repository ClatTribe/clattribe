import type { Metadata } from "next";
import CardReview from "@/portal/components/CardReview";

export const metadata: Metadata = { title: "Flashcards" };

export default function CardsPage() {
  return (
    <>
      <header className="pt-bleed pt-head">
        <h1>Learn it by heart</h1>
        <p className="pt-lead">Cards you know come back later. Cards you miss come back today.</p>
      </header>
      <CardReview />
    </>
  );
}
