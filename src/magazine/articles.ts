import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { Marked } from "marked";

/* One Markdown file per article, in content/magazine. The file name is its address.
   A line such as [[marks]] puts in the widget of that name from src/magazine/widgets.tsx. */
const folder = path.join(process.cwd(), "content/magazine");

export type Article = {
  slug: string;
  title: string;
  dek: string;
  topic: string;
  /* When it was written and its facts were last checked, as YYYY-MM-DD. */
  date: string;
  /* A picture in public/magazine, and the colour behind it. */
  object: string;
  tone: "yellow" | "grey" | "red";
  /* The cover story leads the magazine's front page. */
  cover?: boolean;
  points: string[];
  faq: { q: string; a: string }[];
  sources: [name: string, url: string][];
  minutes: number;
};
export type Part = { html: string } | { widget: string };
export type Heading = { id: string; text: string };

const slugify = (text: string) => text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

function load(slug: string) {
  const { data, content } = matter(readFileSync(path.join(folder, `${slug}.md`), "utf8"));
  const minutes = Math.max(1, Math.round(content.split(/\s+/).length / 200));
  return { article: { ...data, slug, minutes } as Article, content };
}

/** The cover story first, then the newest. */
export const articles: Article[] = readdirSync(folder)
  .filter((file) => file.endsWith(".md"))
  .map((file) => load(file.slice(0, -3)).article)
  .sort((a, b) => Number(!!b.cover) - Number(!!a.cover) || b.date.localeCompare(a.date) || a.slug.localeCompare(b.slug));

export function readArticle(slug: string) {
  const headings: Heading[] = [];
  const marked = new Marked({
    gfm: true,
    renderer: {
      heading({ tokens, depth }) {
        const text = this.parser.parseInline(tokens, this.parser.textRenderer);
        const id = slugify(text);
        if (depth === 2) headings.push({ id, text });
        return `<h${depth} id="${id}">${this.parser.parseInline(tokens)}</h${depth}>`;
      },
    },
  });
  const { article, content } = load(slug);
  // Splitting on a captured group leaves the widget names at the odd places.
  const parts: Part[] = content.split(/^\[\[([a-z-]+)\]\]$/m).map((text, i) =>
    i % 2
      ? { widget: text }
      : {
          html: (marked.parse(text, { async: false }) as string)
            .replaceAll("<table>", '<div class="mg-table" tabindex="0" role="region" aria-label="Table"><table>')
            .replaceAll("</table>", "</table></div>"),
        },
  );
  return { article, parts, headings };
}

export const showDate = (date: string) =>
  new Date(`${date}T00:00:00Z`).toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" });
