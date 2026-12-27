export type DeckId = "maxims" | "articles" | "words";

export interface Card {
  id: string;
  deck: DeckId;
  front: string;
  back: string;
  note?: string;
}

export const DECKS: { id: DeckId; name: string; prompt: string }[] = [
  { id: "maxims", name: "Legal maxims", prompt: "What does it mean?" },
  { id: "articles", name: "Constitution", prompt: "What does it provide?" },
  { id: "words", name: "Vocabulary", prompt: "What does it mean?" },
];

function deck(id: DeckId, rows: [front: string, back: string, note?: string][]): Card[] {
  return rows.map(([front, back, note], i) => ({ id: `${id}-${i + 1}`, deck: id, front, back, note }));
}

export const CARDS: Card[] = [
  ...deck("maxims", [
    ["Actus non facit reum nisi mens sit rea", "An act does not make a person guilty unless the mind is also guilty.", "The basis of mens rea in criminal law."],
    ["Audi alteram partem", "Hear the other side.", "A rule of natural justice: no one is condemned unheard."],
    ["Nemo judex in causa sua", "No one should be a judge in their own cause.", "The rule against bias."],
    ["Volenti non fit injuria", "No legal injury is done to one who consents.", "A spectator hit by a cricket ball usually cannot sue."],
    ["Damnum sine injuria", "Damage without the breach of a legal right.", "No remedy, however large the loss. Fair competition is the usual example."],
    ["Injuria sine damno", "Breach of a legal right without actual damage.", "A remedy exists. In Ashby v. White a voter was wrongly refused a vote."],
    ["Res ipsa loquitur", "The thing speaks for itself.", "Negligence is inferred from the accident, as when a surgeon leaves a swab inside a patient."],
    ["Ignorantia juris non excusat", "Ignorance of the law is no excuse.", "A mistake of fact may excuse. A mistake of law does not."],
    ["Respondeat superior", "Let the principal answer.", "The basis of an employer’s vicarious liability."],
    ["Res judicata", "A matter already decided.", "The same parties cannot litigate the same issue again."],
    ["Ubi jus ibi remedium", "Where there is a right, there is a remedy."],
    ["Caveat emptor", "Let the buyer beware.", "Now limited by consumer protection law and implied conditions of sale."],
    ["Ratio decidendi", "The reason for the decision.", "The binding part of a judgment."],
    ["Obiter dictum", "Something said by the way.", "A remark that was not needed for the decision. Persuasive, not binding."],
    ["Quid pro quo", "Something for something.", "The idea behind consideration in contract."],
    ["De minimis non curat lex", "The law does not concern itself with trifles."],
  ]),
  ...deck("articles", [
    ["Article 14", "Equality before the law and equal protection of the laws."],
    ["Article 17", "Abolition of untouchability."],
    ["Article 19(1)(a)", "Freedom of speech and expression, for citizens.", "Restrictions must fall within Article 19(2)."],
    ["Article 20", "Protection in respect of conviction for offences.", "No retrospective criminal law, no double jeopardy, no compelled self-incrimination."],
    ["Article 21", "Protection of life and personal liberty.", "Read to include privacy in Puttaswamy (2017)."],
    ["Article 21A", "Free and compulsory education for children aged six to fourteen.", "Added by the 86th Amendment, 2002."],
    ["Article 22", "Protection against arrest and detention in certain cases.", "Grounds of arrest, access to a lawyer, and a magistrate within 24 hours."],
    ["Article 32", "The right to move the Supreme Court to enforce fundamental rights."],
    ["Article 44", "The State shall endeavour to secure a uniform civil code.", "A Directive Principle, so not enforceable by a court."],
    ["Article 51A", "Fundamental duties of citizens.", "Added by the 42nd Amendment, 1976."],
    ["Article 72", "The President’s power to grant pardons.", "A Governor’s similar power is in Article 161."],
    ["Article 110", "Definition of a Money Bill.", "The Speaker of the Lok Sabha certifies it."],
    ["Article 131", "The Supreme Court’s original jurisdiction in disputes between governments."],
    ["Article 226", "Power of the High Courts to issue writs.", "Wider than Article 32: it covers fundamental rights and any other purpose."],
    ["Article 356", "President’s Rule in a state.", "Limited by S. R. Bommai v. Union of India (1994)."],
    ["Article 368", "Power and procedure to amend the Constitution.", "Subject to the basic structure doctrine, Kesavananda Bharati (1973)."],
  ]),
  ...deck("words", [
    ["Abrogate", "To repeal or do away with formally.", "The old rule was abrogated by the new Act."],
    ["Acquiesce", "To accept something without protest.", "She acquiesced in the change by staying silent."],
    ["Ambiguous", "Open to more than one meaning.", "An ambiguous clause invites a dispute."],
    ["Arbitrary", "Based on whim rather than reason.", "Arbitrary state action offends Article 14."],
    ["Candid", "Frank and honest.", "A candid admission helped settle the case."],
    ["Cogent", "Clear, logical and convincing.", "The court asked for cogent reasons."],
    ["Dissent", "To disagree with the majority.", "One judge wrote a dissent."],
    ["Equivocal", "Deliberately unclear.", "His equivocal reply was not an acceptance."],
    ["Exonerate", "To clear of blame.", "The inquiry exonerated the officer."],
    ["Impartial", "Not favouring either side.", "A judge must be impartial and be seen to be so."],
    ["Insidious", "Causing harm gradually and without being noticed.", "The insidious effect of small delays."],
    ["Mitigate", "To make less severe.", "An apology may mitigate the sentence."],
    ["Obsolete", "No longer in use.", "Parliament repealed hundreds of obsolete laws."],
    ["Pragmatic", "Guided by practical results rather than theory.", "A pragmatic settlement suited both sides."],
    ["Redundant", "No longer needed; repeating what is already said.", "The second clause is redundant."],
    ["Tacit", "Understood without being stated.", "There was tacit agreement on the date."],
  ]),
];
