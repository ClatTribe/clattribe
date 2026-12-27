"use client";
import { useEffect, useRef } from "react";

/* The opening scene: a rendered gavel sequence scrubbed by the scroll position.
   Frames are in public/gavel (d = landscape, m = portrait). The strike is at 80%. */
const SETS = { d: { count: 72, w: 1440, h: 810 }, m: { count: 54, w: 640, h: 1140 } };
const STRIKE = 0.8;

const src = (set: "d" | "m", i: number) => `/gavel/${set}/${String(i).padStart(3, "0")}.webp`;

export default function GavelScene({ children }: { children: React.ReactNode }) {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const el = root.current!;
    const cv = canvas.current!;
    const ctx = cv.getContext("2d")!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const set: "d" | "m" = innerWidth / innerHeight < 0.9 ? "m" : "d";
    const { count, w, h } = SETS[set];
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

    // Load a coarse pass first so the scene can be scrubbed early, then fill the gaps.
    const order = [...new Set([0, ...[8, 4, 2, 1].flatMap((step) =>
      Array.from({ length: Math.ceil(count / step) }, (_, k) => k * step),
    )])];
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

      const i = nearest(Math.round(shown * (count - 1)));
      const since = shown - STRIKE;
      const hit = since > 0 && since < 0.05 ? 1 - since / 0.05 : 0;
      if (i >= 0 && (i !== drawn || hit)) {
        const scale = Math.max(cv.width / w, cv.height / h) * (1 + hit * 0.025);
        const x = (cv.width - w * scale) * (set === "d" ? 0.72 : 0.5);
        const y = (cv.height - h * scale) / 2 + Math.sin(since * 900) * hit * cv.height * 0.008;
        ctx.drawImage(frames[i], x, y, w * scale, h * scale);
        drawn = hit ? -1 : i;
        cv.style.opacity = "1";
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
      el.classList.remove("is-live");
    };
  }, []);

  return (
    <section ref={root} className="ct-scene">
      <div className="ct-scene-stage">
        <picture>
          <source media="(max-aspect-ratio: 9/10)" srcSet="/gavel/m/000.webp" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/gavel/d/000.webp" alt="" className="ct-scene-poster" fetchPriority="high" />
        </picture>
        <canvas ref={canvas} aria-hidden="true" />
        <div className="ct-scene-shade" />
        {children}
      </div>
    </section>
  );
}
