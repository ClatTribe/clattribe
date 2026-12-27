import type { Metadata } from "next";
import CardReview from "@/portal/components/CardReview";

export const metadata: Metadata = { title: "Flashcards" };

export default function CardsPage() {
  return (
    <>
      <h1>Flashcards</h1>
      <p className="pt-lead">Cards you know come back later. Cards you miss come back today.</p>
      <CardReview />
    </>
  );
}
