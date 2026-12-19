"use client";
import { useEffect, useRef, useState } from "react";
import { IconClose } from "./icons";

export default function Gallery({ images, alt }: { images: string[]; alt: string }) {
  const track = useRef<HTMLDivElement>(null);
  const lbTrack = useRef<HTMLDivElement>(null);
  const [idx, setIdx] = useState(0);
  const [lb, setLb] = useState<number | null>(null);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const on = () => setIdx(Math.round(el.scrollLeft / el.clientWidth));
    el.addEventListener("scroll", on, { passive: true });
    return () => el.removeEventListener("scroll", on);
  }, []);

  useEffect(() => {
    if (lb === null) return;
    document.body.style.overflow = "hidden";
    const el = lbTrack.current;
    if (el) el.scrollLeft = lb * el.clientWidth;
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLb(null);
      if (e.key === "ArrowRight") el?.scrollBy({ left: el.clientWidth, behavior: "smooth" });
      if (e.key === "ArrowLeft") el?.scrollBy({ left: -el.clientWidth, behavior: "smooth" });
    };
    window.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", key);
    };
  }, [lb]);

  const goTo = (i: number) => {
    const el = track.current;
    if (el) el.scrollTo({ left: i * el.clientWidth, behavior: "smooth" });
    setIdx(i);
  };

  return (
    <div className="gallery">
      <div className="g-main">
        <div className="g-track" ref={track}>
          {images.map((src, i) => (
            <button key={src + i} type="button" onClick={() => setLb(i)} aria-label={`Kép ${i + 1} nagyítása`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt={i === 0 ? alt : `${alt} – ${i + 1}. kép`} loading={i === 0 ? "eager" : "lazy"} />
            </button>
          ))}
        </div>
        {images.length > 1 && <span className="g-count">{idx + 1} / {images.length}</span>}
      </div>
      {images.length > 1 && (
        <div className="g-thumbs" role="tablist" aria-label="Képek">
          {images.map((src, i) => (
            <button key={src + i} type="button" role="tab" aria-selected={i === idx} className={i === idx ? "on" : ""} onClick={() => goTo(i)} aria-label={`${i + 1}. kép`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={src} alt="" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      {lb !== null && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label="Képnézegető">
          <div className="lb-bar">
            <span>{alt}</span>
            <button className="icon-btn" aria-label="Bezárás" onClick={() => setLb(null)}><IconClose /></button>
          </div>
          <div className="lb-track" ref={lbTrack}>
            {images.map((src, i) => (
              <div key={src + i}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={src} alt="" />
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
