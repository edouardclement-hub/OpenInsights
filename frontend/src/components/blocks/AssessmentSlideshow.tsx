"use client";

import { useState, useCallback, useEffect, useId, useRef } from "react";
import Image from "next/image";
import type { AssessmentSlide } from "@/lib/assessment-slides";
import { trackEvent } from "@/lib/analytics";

/**
 * Which deck the keyboard drives when a page carries more than one. A deck open
 * in full screen always has it; otherwise it is the deck last clicked or
 * focused, and until one has been, the page's main deck.
 */
let fullScreenDeck: string | null = null;
let lastUsedDeck: string | null = null;

export function AssessmentSlideshow({
  slides,
  pdf,
  label,
  companion = false,
}: {
  slides: AssessmentSlide[];
  /** Full deck behind the slides, offered from the full-screen toolbar. */
  pdf?: { href: string; filename: string };
  /** Accessible name for the deck, to tell it apart from another on the page. */
  label?: string;
  /**
   * A second deck further down the page: its images load lazily, and it takes
   * the arrow keys only once the reader has used it.
   */
  companion?: boolean;
}) {
  const deckId = useId();
  const [i, setI] = useState(0);
  const [full, setFull] = useState(false);
  const total = slides.length;
  const prev = useCallback(() => setI((v) => (v - 1 + total) % total), [total]);
  const next = useCallback(() => setI((v) => (v + 1) % total), [total]);

  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLButtonElement>(null);
  const touchX = useRef<number | null>(null);

  const markUsed = useCallback(() => {
    lastUsedDeck = deckId;
  }, [deckId]);

  useEffect(
    () => () => {
      if (lastUsedDeck === deckId) lastUsedDeck = null;
    },
    [deckId]
  );

  useEffect(() => {
    if (!full) return;
    fullScreenDeck = deckId;
    return () => {
      fullScreenDeck = null;
    };
  }, [full, deckId]);

  // Arrow keys drive the slideshow; Escape leaves full screen.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const owner = fullScreenDeck ?? lastUsedDeck;
      if (owner === null ? companion : owner !== deckId) return;
      if (e.key === "ArrowLeft") prev();
      else if (e.key === "ArrowRight") next();
      else if (e.key === "Escape" && full) setFull(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [prev, next, full, companion, deckId]);

  // Lock background scroll while the lightbox is open, and move focus into it.
  // Focus only returns to the opener after a real close: focusing on mount would
  // scroll the slideshow into view and the page would not open at the top.
  const hasOpened = useRef(false);
  useEffect(() => {
    if (!full) {
      if (hasOpened.current) openerRef.current?.focus();
      return;
    }
    hasOpened.current = true;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [full]);

  const current = slides[i];

  const onTouchStart = (e: React.TouchEvent) => {
    touchX.current = e.changedTouches[0].clientX;
  };
  const onTouchEnd = (e: React.TouchEvent) => {
    if (touchX.current === null) return;
    const dx = e.changedTouches[0].clientX - touchX.current;
    if (Math.abs(dx) > 45) (dx < 0 ? next : prev)();
    touchX.current = null;
  };

  const dots = (
    <div className="slideshow-dots" role="tablist">
      {slides.map((_, idx) => (
        <button
          key={idx}
          role="tab"
          aria-selected={idx === i}
          aria-label={`Go to slide ${idx + 1}`}
          className={idx === i ? "dot active" : "dot"}
          onClick={() => setI(idx)}
        />
      ))}
    </div>
  );

  return (
    <>
      <div
        className="slideshow"
        role={label ? "group" : undefined}
        aria-label={label}
        aria-roledescription="carousel"
        onPointerDown={markUsed}
        onFocus={markUsed}
      >
        <button
          ref={openerRef}
          type="button"
          className="slideshow-image-wrap slideshow-expand-hit"
          onClick={() => setFull(true)}
          aria-label={`Expand slide ${i + 1} of ${total} to full screen`}
          title="Click to expand"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          <Image
            src={current.image}
            alt={current.title}
            fill
            sizes="(max-width: 768px) 100vw, 800px"
            style={{ objectFit: "contain" }}
            priority={!companion && i === 0}
          />
          <span className="slideshow-expand-badge" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
              <polyline points="15 3 21 3 21 9" />
              <polyline points="9 21 3 21 3 15" />
              <line x1="21" y1="3" x2="14" y2="10" />
              <line x1="3" y1="21" x2="10" y2="14" />
            </svg>
            Expand
          </span>
        </button>
        <div className="slideshow-controls">
          <button onClick={prev} aria-label="Previous slide" className="slideshow-nav">
            ←
          </button>
          {dots}
          <button onClick={next} aria-label="Next slide" className="slideshow-nav">
            →
          </button>
        </div>
      </div>

      {full && (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`${current.title}. Slide ${i + 1} of ${total}.`}
          onClick={(e) => {
            if (e.target === e.currentTarget) setFull(false);
          }}
        >
          <div className="lightbox-bar">
            <div className="lightbox-caption">
              <strong>{current.title}</strong>
              <span>
                {i + 1} / {total}
              </span>
            </div>
            <div className="lightbox-bar-actions">
              {pdf && (
                <a
                  className="lightbox-download"
                  href={pdf.href}
                  download={pdf.filename}
                  onClick={() =>
                    trackEvent("slideshow_pdf_download", {
                      file_name: pdf.filename,
                      slide: i + 1,
                    })
                  }
                >
                  <svg viewBox="0 0 24 24" fill="none" strokeWidth="2" aria-hidden="true">
                    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                    <polyline points="7 10 12 15 17 10" />
                    <line x1="12" y1="15" x2="12" y2="3" />
                  </svg>
                  <span>Download PDF</span>
                </a>
              )}
              <button
                ref={closeRef}
                type="button"
                className="lightbox-close"
                onClick={() => setFull(false)}
                aria-label="Close full screen (Escape)"
              >
                <svg viewBox="0 0 24 24" fill="none" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>
          </div>

          <div className="lightbox-stage" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <button
              onClick={prev}
              aria-label="Previous slide"
              className="lightbox-nav lightbox-nav-prev"
            >
              ←
            </button>
            {/* Deliberately a plain <img>: next/image would serve a downscaled
                render, and full screen needs the original pixels so the small
                axis labels on these charts stay legible. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              key={current.image}
              src={current.image}
              alt={current.title}
              className="lightbox-image"
            />
            <button
              onClick={next}
              aria-label="Next slide"
              className="lightbox-nav lightbox-nav-next"
            >
              →
            </button>
          </div>

          <div className="lightbox-footer">
            {current.description && <p>{current.description}</p>}
            {dots}
          </div>
        </div>
      )}
    </>
  );
}
