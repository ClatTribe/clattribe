"use client";
import { useRef, useState } from "react";
import { studentVideos } from "./data";

function Card({ name, detail, url }: { name: string; detail?: string; url: string }) {
  const video = useRef<HTMLVideoElement>(null);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);

  async function play() {
    if (failed) return void window.open(url, "_blank", "noopener");
    try {
      await video.current?.play();
      setPlaying(true);
    } catch {
      setFailed(true);
      window.open(url, "_blank", "noopener");
    }
  }

  return (
    <li className={playing ? "ct-video is-playing" : "ct-video"}>
      <span className="ct-video-initial" aria-hidden="true">{name[0]}</span>
      {!failed && (
        // Hosted on clatutor.com. If it cannot load, the card opens the file in a new tab instead.
        <video
          ref={video}
          src={`${url}#t=1.5`}
          preload="metadata"
          playsInline
          controls={playing}
          onError={() => setFailed(true)}
          onEnded={() => setPlaying(false)}
        />
      )}
      {!playing && (
        <button type="button" onClick={play} aria-label={`Play ${name}’s video`}>
          <span className="ct-video-play">
            <svg viewBox="0 0 24 24" width="26" height="26" aria-hidden="true"><path d="M8 5v14l11-7z" /></svg>
          </span>
          <span className="ct-video-name">
            <strong>{name}</strong>
            {detail && <span>{detail}</span>}
          </span>
        </button>
      )}
    </li>
  );
}

export default function StudentVideos() {
  return (
    <ul className="ct-videos">
      {studentVideos.map((v) => <Card key={v.name} {...v} />)}
    </ul>
  );
}
