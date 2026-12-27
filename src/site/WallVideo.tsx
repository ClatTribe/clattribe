"use client";
import { useEffect, useRef, useState } from "react";

const PHONE = "(max-width: 44rem)";
const MOVES = "(prefers-reduced-motion: no-preference)";

/** The flip-dot wall. With reduced motion no source matches, so only the still picture loads. */
export default function WallVideo() {
  const video = useRef<HTMLVideoElement>(null);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // React leaves `muted` out of the server's HTML, and browsers refuse to autoplay without it.
    const v = video.current;
    if (!v || !matchMedia(MOVES).matches) return;
    v.muted = true;
    v.play().catch(() => setPaused(true));
  }, []);

  const toggle = () => {
    const v = video.current;
    if (!v) return;
    if (v.paused) void v.play();
    else v.pause();
  };

  return (
    <div className="ct-wall">
      <picture>
        <source media={PHONE} srcSet="/hero/wall-phone.webp" />
        <img src="/hero/wall-desktop.webp" alt="" fetchPriority="high" />
      </picture>
      <video
        ref={video}
        muted
        loop
        playsInline
        autoPlay
        aria-hidden="true"
        onPlay={() => setPaused(false)}
        onPause={() => setPaused(true)}
      >
        <source media={`${MOVES} and ${PHONE}`} src="/hero/wall-phone.mp4" type="video/mp4" />
        <source media={`${MOVES} and (min-width: 44.01rem)`} src="/hero/wall-desktop.mp4" type="video/mp4" />
      </video>
      <button type="button" className="ct-wall-toggle" onClick={toggle} aria-label={paused ? "Play the animation" : "Pause the animation"}>
        <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
          <path d={paused ? "M7 4v16l13-8z" : "M6 4h4v16H6zM14 4h4v16h-4z"} />
        </svg>
      </button>
    </div>
  );
}
