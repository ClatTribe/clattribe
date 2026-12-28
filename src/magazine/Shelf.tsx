"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useState } from "react";
import type { Article } from "./articles";
import Card from "./Card";

const ALL = "All";

/* Every article, filtered by topic. */
export default function Shelf({ articles }: { articles: Article[] }) {
  const [topic, setTopic] = useState(ALL);
  const topics = [ALL, ...new Set(articles.map((a) => a.topic))];
  const shown = articles.filter((a) => topic === ALL || a.topic === topic);
  return (
    <>
      <div className="ct-picker-tabs mg-tabs" role="group" aria-label="Topic">
        {topics.map((t) => (
          <button key={t} type="button" aria-pressed={t === topic} onClick={() => setTopic(t)}>
            {t === topic && (
              <motion.span layoutId="mg-topic" className="ct-picker-pill" transition={{ type: "spring", stiffness: 380, damping: 32 }} />
            )}
            <span>{t}</span>
          </button>
        ))}
      </div>
      <p className="pr-hidden" role="status">{shown.length} {shown.length === 1 ? "article" : "articles"}</p>
      <ul className="mg-grid" data-all={topic === ALL || undefined}>
        <AnimatePresence mode="popLayout" initial={false}>
          {shown.map((a) => (
            <motion.li
              key={a.slug}
              layout
              initial={{ opacity: 0, y: 24 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            >
              <Card article={a} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </>
  );
}
