"use client";
import { motion } from "framer-motion";
import { useState } from "react";
import { centres } from "./data";

/* Pins are placed from each area's latitude and longitude, so the layout is true to the city. */
const X = (lon: number) => ((lon - 77.5) / 0.28) * 640;
const Y = (lat: number) => ((13.14 - lat) / 0.25) * 580;
const hub = { x: X(77.591), y: Y(12.979) };

export default function CentreMap() {
  const [active, setActive] = useState(0);
  const pins = centres.map((c) => ({ ...c, x: X(c.lon), y: Y(c.lat) }));
  return (
    <div className="ct-map">
      <svg viewBox="0 0 640 580" role="img" aria-label="Map of the five CLATutor centres in Bangalore">
        <defs>
          <pattern id="ct-dots" width="16" height="16" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill="#ffcb05" />
          </pattern>
          <radialGradient id="ct-fade" cx="0.45" cy="0.55" r="0.55">
            <stop offset="0" stopColor="#fff" stopOpacity="0.5" />
            <stop offset="1" stopColor="#fff" stopOpacity="0" />
          </radialGradient>
          <mask id="ct-city"><rect width="640" height="580" fill="url(#ct-fade)" /></mask>
        </defs>
        <rect width="640" height="580" fill="url(#ct-dots)" mask="url(#ct-city)" />
        {pins.map((p, i) => {
          const bend = { x: (hub.x + p.x) / 2 + (p.y - hub.y) * 0.18, y: (hub.y + p.y) / 2 - (p.x - hub.x) * 0.18 };
          return (
            <motion.path
              key={p.name}
              d={`M${hub.x} ${hub.y} Q${bend.x} ${bend.y} ${p.x} ${p.y}`}
              fill="none"
              stroke="#ffcb05"
              strokeWidth={i === active ? 3 : 1.25}
              strokeOpacity={i === active ? 1 : 0.4}
              initial={{ pathLength: 0 }}
              whileInView={{ pathLength: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 1.1, delay: 0.2 + i * 0.12, ease: "easeInOut" }}
            />
          );
        })}
        {pins.map((p, i) => (
          <g key={p.name} className={i === active ? "ct-pin is-active" : "ct-pin"} onMouseEnter={() => setActive(i)}>
            <circle className="ct-pin-pulse" cx={p.x} cy={p.y} r="12" />
            <circle cx={p.x} cy={p.y} r={i === active ? 11 : 7} />
            <text x={p.x + 20} y={p.y + 7}>{p.name}</text>
          </g>
        ))}
      </svg>
      <ul>
        {pins.map((p, i) => (
          <li key={p.name} className={i === active ? "is-active" : undefined} onMouseEnter={() => setActive(i)}>
            <button type="button" aria-expanded={i === active} onClick={() => setActive(i)} onFocus={() => setActive(i)}>
              {p.name}
            </button>
            <div className="ct-map-detail">
              <div>
                <p>{p.address}</p>
                <a href={p.map} tabIndex={i === active ? 0 : -1}>Get directions</a>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
