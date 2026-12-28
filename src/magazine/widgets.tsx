import PassageQuestion from "@/site/PassageQuestion";
import type { Question } from "@/site/data";
import Bars from "./Bars";

const rule = [
  { text: "An employer must pay for harm caused by an employee in the course of employment. An act is in the course of employment if it is a way of doing the work the employee was hired to do, " },
];

const scooterOne: Question = {
  passage: [
    ...rule,
    { text: "even a way the employer had forbidden", key: true },
    { text: ". The employer is not liable where the employee has left the work to do something purely for himself." },
  ],
  ask: "Imran delivers food for Zippy Meals, which has told him in writing never to ride above 40 km/h. Late with an order, he rides at 60 km/h and hits Farah’s parked car. Must Zippy Meals pay Farah?",
  options: [
    { text: "No, because Imran broke a clear written instruction.", note: "The instruction is real, but the rule covers forbidden ways of doing the job too." },
    { text: "No, because Imran alone chose to speed.", note: "The rule never asks who was to blame. It asks whether he was doing his work." },
    { text: "Yes, because he was delivering an order, which is the work he was hired to do.", note: "Speeding was a forbidden way of making a delivery, and it was still a delivery." },
    { text: "Yes, because a large company can afford to pay.", note: "Right result, wrong reason. The rule says nothing about who has more money." },
  ],
  answer: 2,
};

const scooterTwo: Question = {
  passage: [
    ...rule,
    { text: "even a way the employer had forbidden. The employer is not liable where the employee " },
    { text: "has left the work to do something purely for himself", key: true },
    { text: "." },
  ],
  ask: "Imran finishes his last delivery. Before returning the company’s scooter, he rides across the city to a friend’s birthday and hits a cyclist on the way. Must Zippy Meals pay the cyclist?",
  options: [
    { text: "Yes, because the scooter belongs to Zippy Meals.", note: "The rule turns on what Imran was doing. It says nothing about who owns the scooter." },
    { text: "Yes, because he had not yet returned the scooter.", note: "It sounds like he was still at work, but the ride itself was for the party." },
    { text: "No, because the company never allowed private trips.", note: "Right result, wrong reason. Permission did not matter in the first accident, and it does not matter here." },
    { text: "No, because the ride to the party was purely for himself.", note: "This is the exception in the last sentence. He had left the work." },
  ],
  answer: 3,
};

const editorial: Question = {
  passage: [
    { text: "It is often said that long court holidays are the reason cases take so long to decide. The complaint is understandable. A litigant who has waited nine years does not want to hear that the judge is away for the summer. " },
    { text: "Yet the holidays are a small part of the delay", key: true },
    { text: ". Judges’ posts lie vacant for months, and hearings are put off because a lawyer or a witness has not come. Cancel every holiday, and a court with half its judges missing will still be slow." },
  ],
  ask: "What is the writer’s main point?",
  options: [
    { text: "Court holidays should be cancelled so that cases finish sooner.", note: "This is the view in the first sentence. “It is often said” is a sign that the writer is about to question it." },
    { text: "Vacant posts and adjournments cause more delay than holidays do.", note: "Everything after “Yet” supports this, and the last sentence says it again." },
    { text: "Litigants are wrong to complain about delay.", note: "The writer calls the complaint understandable. The disagreement is about its cause." },
    { text: "Judges need long holidays because their work is hard.", note: "Nothing in the passage says this. It is a view you may have heard elsewhere." },
  ],
  answer: 1,
};

const phases = [
  { name: "Read", when: "January to March", weeks: 13 },
  { name: "Learn", when: "April to June", weeks: 13 },
  { name: "Time", when: "July to September", weeks: 13 },
  { name: "Revise", when: "October to exam day", weeks: 9 },
];

function Year() {
  return (
    <figure className="mg-figure">
      <figcaption>48 weeks, one bar for each</figcaption>
      <ol className="mg-year">
        {phases.map((p) => (
          <li key={p.name} style={{ "--weeks": p.weeks } as React.CSSProperties}>
            <span className="mg-year-bars" aria-hidden="true">
              {Array.from({ length: p.weeks }, (_, i) => <i key={i} style={{ "--i": i } as React.CSSProperties} />)}
            </span>
            <strong>{p.name}</strong>
            <span>{p.when}, {p.weeks} weeks</span>
          </li>
        ))}
      </ol>
    </figure>
  );
}

const widgets: Record<string, React.ReactNode> = {
  "scooter-one": <PassageQuestion title="The first accident" question={scooterOne} />,
  "scooter-two": <PassageQuestion title="The second accident" question={scooterTwo} />,
  editorial: <PassageQuestion title="Find the main point" question={editorial} />,
  year: <Year />,
  marks: (
    <Bars
      title="All India Rank at each score, CLAT 2027"
      columns={["Marks", "Approximate rank"]}
      note="Reported by students to Careers360. Longer bars are worse ranks."
      rows={[["110", 270], ["108.25", 650], ["105", 2725], ["100", 8225], ["95", 14500]].map(([label, value]) => ({
        label: String(label), value: Number(value), shown: Number(value).toLocaleString("en-IN"),
      }))}
    />
  ),
  fees: (
    <Bars
      title="First-year fee, five-year law degree"
      columns={["University", "First-year fee"]}
      note="Lakh rupees, rounded. Collected by Law Prep Tutorial, December 2026. Some figures include housing."
      rows={([
        ["RMLNLU Lucknow", 2.05], ["HNLU Raipur", 2.35], ["GNLU Gandhinagar", 2.72], ["NALSAR Hyderabad", 3.02],
        ["NLU Jodhpur", 3.36], ["DSNLU Visakhapatnam", 4.4], ["NLSIU Bengaluru", 5.38], ["IIULER Goa", 10.97],
      ] as const).map(([label, value]) => ({ label, value, shown: `₹${value.toFixed(2)} lakh` }))}
    />
  ),
};

export default function Widget({ name }: { name: string }) {
  if (!(name in widgets)) throw new Error(`No magazine widget is called "${name}"`);
  return <div className="mg-widget">{widgets[name]}</div>;
}
