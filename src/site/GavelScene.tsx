"use client";
import { useEffect, useRef } from "react";

/* The opening scene: a rendered gavel sequence scrubbed by the scroll position.
   Frames are in public/gavel (d = landscape, m = portrait) with a transparent background.
   Frames 0 to `rest` play once on load, as the gavel lifts; scrolling plays the others. */
const SETS = { d: { count: 84, rest: 36, w: 1440, h: 810 }, m: { count: 60, rest: 24, w: 640, h: 1140 } };
const STRIKE = 0.75;
const INTRO_MS = 1900;

const src = (set: "d" | "m", i: number) => `/gavel/${set}/${String(i).padStart(3, "0")}.webp`;

export default function GavelScene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const set: "d" | "m" = innerWidth / innerHeight < 0.9 || innerWidth <= 896 ? "m" : "d";
    const { count, rest, w, h } = SETS[set];
    const frames: HTMLImageElement[] = [];
    let stopped = false;
    let raf = 0;
    let shown = 0;
    let drawn = -1;

    const load = (i: number) =>
      new Promise<void>((done) => {
        if (frames[i] || stopped) return done();
        const img = new Image();
        img.onload = () => {
          frames[i] = img;
          drawn = -1;
          done();
        };
        img.onerror = () => done();
        img.src = src(set, i);
      });

    // The lift first, then a coarse pass so scrolling works early, then the gaps.
    const every = (step: number) => Array.from({ length: Math.ceil(count / step) }, (_, k) => k * step);
    const order = [...new Set([...Array.from({ length: rest + 1 }, (_, i) => i), ...[8, 4, 2, 1].flatMap(every)])];
    let introStart = 0;
    const worker = async () => {
      while (order.length && !stopped) await load(order.shift()!);
    };
    void Promise.all(Array.from({ length: 6 }, worker));

    const resize = () => {
      const ratio = Math.min(devicePixelRatio || 1, 1.75);
      cv.width = cv.clientWidth * ratio;
      cv.height = cv.clientHeight * ratio;
      drawn = -1;
    };

    const nearest = (i: number) => {
      for (let d = 0; d < count; d++) {
        if (frames[i - d]) return i - d;
        if (frames[i + d]) return i + d;
      }
      return -1;
    };

    const captions = [...el.querySelectorAll<HTMLElement>("[data-from]")];

    const tick = () => {
      raf = requestAnimationFrame(tick);
      const box = el.getBoundingClientRect();
      if (box.bottom < 0) return;
      const target = Math.min(1, Math.max(0, -box.top / (box.height - innerHeight)));
      shown += (target - shown) * 0.14;
      if (Math.abs(target - shown) < 0.0004) shown = target;

      if (!introStart && frames.filter((f, k) => f && k <= rest).length > rest) introStart = performance.now();
      const played = introStart ? Math.min(1, (performance.now() - introStart) / INTRO_MS) : 0;
      const lift = played < 0.5 ? 4 * played ** 3 : 1 - (2 - 2 * played) ** 3 / 2;
      const i = nearest(Math.round(lift * rest + shown * (count - 1 - rest)));
      const since = shown - STRIKE;
      const hit = since > 0 && since < 0.05 ? 1 - since / 0.05 : 0;
      if (i >= 0 && (i !== drawn || hit)) {
        // Landscape sits against the right and bottom edges, clear of the header. Portrait sits below the headline.
        const cover = Math.max(cv.width / w, cv.height / h);
        const scale = cover * (set === "m" ? 1 : innerWidth < 1152 ? 0.8 : 0.92) * (1 + hit * 0.015);
        const x = set === "d" ? cv.width - w * scale : (cv.width - w * scale) / 2;
        const y = (cv.height - h * scale * (set === "d" ? 1 : 0.89)) + Math.abs(Math.sin(since * 900)) * hit * cv.height * 0.006;
        ctx.clearRect(0, 0, cv.width, cv.height);
        ctx.drawImage(frames[i], x, y, w * scale, h * scale);
        drawn = hit ? -1 : i;
        cv.style.opacity = "1";
        el.classList.add("is-drawn");
      }
      for (const c of captions) {
        const from = Number(c.dataset.from);
        const to = Number(c.dataset.to);
        const enter = from <= 0 ? 1 : Math.min(1, Math.max(0, (shown - from) / 0.05));
        const leave = to >= 1 ? 0 : Math.min(1, Math.max(0, (shown - to) / 0.05));
        const visible = enter * (1 - leave);
        c.style.opacity = String(visible);
        c.style.transform = `translate3d(0, ${(1 - enter) * 48 - leave * 48}px, 0)`;
        c.style.visibility = visible > 0.01 ? "visible" : "hidden";
      }
    };

    el.classList.add("is-live");
    resize();
    addEventListener("resize", resize);
    raf = requestAnimationFrame(tick);
    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      removeEventListener("resize", resize);
      el.classList.remove("is-live", "is-drawn");
    };
  }, []);

  return (
    <section ref={root} className="ct-scene">
      <div className="ct-scene-stage">
        <picture>
          <source media="(max-aspect-ratio: 9/10), (max-width: 56rem)" srcSet="/gavel/m/000.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gavel/d/000.webp" alt="" className="ct-scene-poster" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ct-scene-layer">{children}</div>
      </div>
    </section>
  );
}
