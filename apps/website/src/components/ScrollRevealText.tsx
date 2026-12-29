import { Fragment, useEffect, useMemo, useRef } from "react";

export interface RevealSegment {
  readonly text: string;
  readonly highlight?: boolean;
}

interface ScrollRevealTextProps {
  readonly segments: readonly RevealSegment[];
  readonly className?: string;
}

interface WordToken {
  readonly key: string;
  readonly word: string;
  readonly highlight: boolean;
  readonly trailingSpace: string;
  readonly index: number;
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

/**
 * Scroll-driven word-by-word text reveal using rAF + CSS custom properties
 * with zero React state updates during scroll.
 */
export function ScrollRevealText({ segments, className = "" }: ScrollRevealTextProps) {
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const tokens = useMemo(() => {
    const list: WordToken[] = [];
    let idx = 0;

    segments.forEach((seg, segIdx) => {
      const parts = seg.text.split(/(\s+)/);
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part || /^\s+$/.test(part)) continue;
        const nextPart = parts[i + 1];
        const trailingSpace = nextPart && /^\s+$/.test(nextPart) ? " " : "";
        list.push({
          key: `${segIdx}-${i}-${idx}`,
          word: part,
          highlight: Boolean(seg.highlight),
          trailingSpace,
          index: idx++,
        });
      }
    });

    return list;
  }, [segments]);

  useEffect(() => {
    const el = paragraphRef.current;
    if (!el) return;

    const total = tokens.length;
    if (total === 0) return;

    const setAllProgress = (value: number) => {
      for (let i = 0; i < total; i++) {
        const node = wordRefs.current[i];
        if (node) {
          node.style.setProperty("--p", value.toFixed(3));
        }
      }
    };

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    if (motionQuery?.matches) {
      setAllProgress(1);
      return;
    }

    let rafId: number | null = null;
    const overlap = 3;

    const updateWords = () => {
      rafId = null;
      const node = paragraphRef.current;
      if (!node) return;

      const rect = node.getBoundingClientRect();
      const vh = window.innerHeight || 800;
      const startY = vh * 0.85;
      const endY = vh * 0.28;
      const span = Math.max(120, startY - endY);
      const progress = clamp01((startY - rect.top) / span);

      for (let i = 0; i < total; i++) {
        const wordEl = wordRefs.current[i];
        if (!wordEl) continue;
        const wp = clamp01((progress * (total + overlap) - i) / overlap);
        wordEl.style.setProperty("--p", wp.toFixed(3));
      }
    };

    const scheduleUpdate = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateWords);
      }
    };

    const onMotionChange = (e: MediaQueryListEvent) => {
      if (e.matches) {
        if (rafId !== null) {
          window.cancelAnimationFrame(rafId);
          rafId = null;
        }
        setAllProgress(1);
      } else {
        scheduleUpdate();
      }
    };

    updateWords();
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    motionQuery?.addEventListener("change", onMotionChange);

    return () => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      motionQuery?.removeEventListener("change", onMotionChange);
    };
  }, [tokens]);

  return (
    <p ref={paragraphRef} className={`reveal-paragraph ${className}`}>
      {tokens.map((token, i) => (
        <Fragment key={token.key}>
          <span
            ref={(node) => {
              wordRefs.current[i] = node;
            }}
            className={`reveal-word ${token.highlight ? "is-highlight" : ""}`}
          >
            {token.word}
          </span>
          {token.trailingSpace}
        </Fragment>
      ))}
    </p>
  );
}
