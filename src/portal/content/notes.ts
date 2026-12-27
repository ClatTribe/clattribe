import type { SectionId } from "./types";

export interface NoteBlock {
  heading: string;
  points: { lead: string; text: string }[];
}

export const NOTES: Record<SectionId, { title: string; readMinutes: number; intro: string; blocks: NoteBlock[] }> = {
  english: {
    title: "How to read a CLAT passage",
    readMinutes: 4,
    intro:
      "The questions test whether you followed the argument: what the writer concluded, how they got there, and how they feel about it.",
    blocks: [
      {
        heading: "Before and during",
        points: [
          { lead: "Skim the questions first.", text: "Knowing that you will be asked about tone or a particular phrase changes how you read." },
          { lead: "Give a set seven to eight minutes.", text: "That covers the passage and its questions. Beyond that you are borrowing time from another section." },
          { lead: "Mark the turns.", text: "“However”, “nevertheless” and “there is something in this” show where the writer’s own view begins or ends." },
          { lead: "Separate fact from opinion.", text: "Many wrong options state a fact from the passage in answer to a question about the author’s view." },
        ],
      },
      {
        heading: "Question types",
        points: [
          { lead: "Inference:", text: "take one small step beyond the text. The safest option is usually right, and “always” or “never” is usually wrong." },
          { lead: "Tone:", text: "cross out the opposite first. Real writers are more often “critical but fair” than “outraged”." },
          { lead: "Main idea:", text: "the answer must fit the whole passage. If it covers only the second paragraph, it is too narrow." },
          { lead: "Word in context:", text: "put each option back into the sentence. The commonest dictionary meaning is often the trap." },
        ],
      },
    ],
  },
  gk: {
    title: "Building GK that lasts a year",
    readMinutes: 3,
    intro:
      "The passage gives you the news. The questions ask for what surrounds it: the article, the institution, the earlier case, the place.",
    blocks: [
      {
        heading: "From one story to five facts",
        points: [
          { lead: "Ask what law applies.", text: "Note the Act, the article or the constitutional body behind the story." },
          { lead: "Ask what came before.", text: "A new ruling usually builds on an older one. Learn the pair together." },
          { lead: "Ask who and where.", text: "The bench, the minister, the headquarters and the host city are all fair questions." },
          { lead: "Write it in your own words.", text: "Two lines a story is enough. Copying a headline teaches you nothing." },
        ],
      },
      {
        heading: "Keeping it",
        points: [
          { lead: "Revise on a schedule.", text: "Look again after a day, a week and a month. The flashcards here do this for you." },
          { lead: "Do not guess blindly.", text: "A wrong answer costs a quarter of a mark. If you can rule out one option, the odds turn in your favour." },
        ],
      },
    ],
  },
  legal: {
    title: "Apply the rule you are given",
    readMinutes: 5,
    intro:
      "You get a principle and a set of facts. The principle in the passage is the law for that question, even if you have read something different elsewhere.",
    blocks: [
      {
        heading: "The method",
        points: [
          { lead: "Break the rule into conditions.", text: "Underline each one, and circle every exception, before you read the facts." },
          { lead: "Match facts to conditions.", text: "If all are met, the rule applies. If one fails, it does not." },
          { lead: "Expect the exception.", text: "When a passage takes the trouble to state an exception, a question on it usually follows." },
          { lead: "Check the reason as well as the result.", text: "Two options often reach the same answer. Only one gives a reason found in the passage." },
        ],
      },
      {
        heading: "Areas that come up often",
        points: [
          { lead: "Torts:", text: "negligence needs duty, breach, causation and damage. An employer answers only for acts in the course of employment." },
          { lead: "Contracts:", text: "a counter-offer ends the offer. Fraud or coercion makes a contract voidable at the choice of the affected party." },
          { lead: "Crime:", text: "look for both the act and the state of mind. Theft becomes robbery when force is used or threatened." },
          { lead: "Constitution:", text: "find the right claimed, then the restriction, then the test the passage gives for whether it is reasonable." },
        ],
      },
      {
        heading: "Common mistakes",
        points: [
          { lead: "Bringing in outside law.", text: "This is the most frequent cause of a confident wrong answer." },
          { lead: "Answering with your sympathy.", text: "A cruel act may be lawful under the given rule, and a kind one may not be." },
        ],
      },
    ],
  },
  logical: {
    title: "Take the argument apart",
    readMinutes: 4,
    intro: "Find the conclusion, find the evidence, and look at the gap between them. Most questions live in that gap.",
    blocks: [
      {
        heading: "Arguments",
        points: [
          { lead: "Conclusion:", text: "ask “what does the writer want me to accept?” It is not always the last sentence." },
          { lead: "Assumption:", text: "something the writer needs but does not say. Try denying it. If the argument falls, you have found it." },
          { lead: "Weaken:", text: "look for another explanation of the same evidence. You need to damage the argument, not disprove it." },
          { lead: "Strengthen:", text: "look for evidence that closes the gap, or rules out the rival explanation." },
        ],
      },
      {
        heading: "Arrangements",
        points: [
          { lead: "Place the fixed facts first.", text: "“R is on Wednesday” goes into the grid before anything conditional." },
          { lead: "Move blocks together.", text: "“Q is immediately after S” is one block of two. Test where the block can fit." },
          { lead: "Solve once.", text: "Finish the arrangement before opening the questions. Then each one takes seconds." },
        ],
      },
    ],
  },
  quant: {
    title: "Quick arithmetic for data sets",
    readMinutes: 4,
    intro: "The maths is Class 10 level. Marks are lost on the base of a percentage, and on time.",
    blocks: [
      {
        heading: "Percentages",
        points: [
          { lead: "Swap when it helps.", text: "36% of 50 is the same as 50% of 36, which is 18." },
          { lead: "Watch the base.", text: "Change is measured on the starting figure. If the total has grown, use the new total for a new share." },
          { lead: "Successive changes:", text: "a rise of a% then b% is a + b + ab/100 per cent overall." },
          { lead: "Fractions to know:", text: "1/3 is 33.3%, 1/6 is 16.7%, 1/7 is 14.3%, 1/8 is 12.5%, 1/9 is 11.1%." },
        ],
      },
      {
        heading: "Ratios, averages and speed",
        points: [
          { lead: "Ratios:", text: "write the parts as multiples of k, then find k from the total." },
          { lead: "Average speed over equal distances:", text: "use 2ab/(a + b), not the simple average." },
          { lead: "Profit and loss:", text: "the percentage is on cost price unless the question says otherwise." },
          { lead: "Read the question before the table.", text: "Then look only at the rows you need. Round when the options are far apart." },
        ],
      },
    ],
  },
};
