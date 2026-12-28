"use client";
import { motion, useReducedMotion } from "framer-motion";

type Row = { label: string; value: number; shown: string };

/* A table whose numbers are also drawn as bars, so it reads the same with or without the picture. */
export default function Bars({ title, columns, rows, note }: { title: string; columns: [string, string]; rows: Row[]; note: string }) {
  const still = useReducedMotion();
  const most = Math.max(...rows.map((r) => r.value));
  return (
    <figure className="mg-figure">
      <table className="mg-bars">
        <caption>{title}</caption>
        <thead>
          <tr><th scope="col">{columns[0]}</th><th scope="col">{columns[1]}</th></tr>
        </thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.label}>
              <th scope="row">{r.label}</th>
              <td>
                <span className="mg-bar-track">
                  <motion.i
                    aria-hidden="true"
                    style={{ width: `${(r.value / most) * 100}%` }}
                    initial={still ? false : { scaleX: 0 }}
                    whileInView={{ scaleX: 1 }}
                    viewport={{ once: true, margin: "0px 0px -10% 0px" }}
                    transition={{ duration: 0.9, delay: i * 0.08, ease: [0.16, 1, 0.3, 1] }}
                  />
                </span>
                <span>{r.shown}</span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{note}</p>
    </figure>
  );
}
