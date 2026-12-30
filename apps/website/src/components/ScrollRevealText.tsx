import { Fragment, useEffect, useMemo, useRef } from "react";
import {
  defaultSpriteLoader,
  extractFrameRect,
  resolveAnimationClip,
  type AnimationName,
  type CharacterConfig,
} from "cursor-critters";

export interface RevealSprite {
  readonly character: CharacterConfig;
  readonly animation: AnimationName;
  readonly frameIndex?: number;
}

export interface RevealSegment {
  readonly text?: string;
  readonly highlight?: boolean;
  readonly sprite?: RevealSprite;
}

interface ScrollRevealTextProps {
  readonly segments: readonly RevealSegment[];
  readonly className?: string;
}

type RevealToken =
  | {
      readonly kind: "word";
      readonly key: string;
      readonly word: string;
      readonly highlight: boolean;
      readonly trailingSpace: string;
      readonly wordIndex: number;
    }
  | {
      readonly kind: "sprite";
      readonly key: string;
      readonly sprite: RevealSprite;
    };

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v));
}

function StaticInlineSprite({ character, animation, frameIndex = 0 }: RevealSprite) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    void defaultSpriteLoader
      .load(character.spriteUrl)
      .then((img) => {
        if (cancelled) return;
        const clip = resolveAnimationClip(character, animation, "S");
        const frames = clip?.frames ?? [0];
        const frame = frames[frameIndex % frames.length] ?? 0;
        const rect = extractFrameRect(character, frame, clip?.flipX ?? false, img.naturalWidth);

        ctx.clearRect(0, 0, character.frameWidth, character.frameHeight);
        ctx.imageSmoothingEnabled = false;
        if (rect.flipX) {
          ctx.save();
          ctx.translate(character.frameWidth, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(
            img,
            rect.sx,
            rect.sy,
            rect.sw,
            rect.sh,
            0,
            0,
            character.frameWidth,
            character.frameHeight,
          );
          ctx.restore();
        } else {
          ctx.drawImage(
            img,
            rect.sx,
            rect.sy,
            rect.sw,
            rect.sh,
            0,
            0,
            character.frameWidth,
            character.frameHeight,
          );
        }
      })
      .catch(() => {
        // Ignore preview load errors
      });

    return () => {
      cancelled = true;
    };
  }, [character, animation, frameIndex]);

  return (
    <span className="reveal-inline-critter" aria-hidden="true">
      <canvas
        ref={canvasRef}
        width={character.frameWidth}
        height={character.frameHeight}
        className="reveal-inline-canvas"
      />
    </span>
  );
}

/**
 * Scroll-driven word-by-word text reveal using rAF + CSS custom properties
 * with zero React state updates during scroll.
 */
export function ScrollRevealText({ segments, className = "" }: ScrollRevealTextProps) {
  const paragraphRef = useRef<HTMLParagraphElement | null>(null);
  const wordRefs = useRef<Array<HTMLSpanElement | null>>([]);

  const { tokens, totalWords } = useMemo(() => {
    const list: RevealToken[] = [];
    let wordIdx = 0;

    segments.forEach((seg, segIdx) => {
      if (seg.sprite) {
        list.push({
          kind: "sprite",
          key: `sprite-${segIdx}-${seg.sprite.character.id}`,
          sprite: seg.sprite,
        });
        return;
      }

      const parts = (seg.text ?? "").split(/(\s+)/);
      for (let i = 0; i < parts.length; i++) {
        const part = parts[i];
        if (!part || /^\s+$/.test(part)) continue;
        const nextPart = parts[i + 1];
        const trailingSpace = nextPart && /^\s+$/.test(nextPart) ? " " : "";
        list.push({
          kind: "word",
          key: `${segIdx}-${i}-${wordIdx}`,
          word: part,
          highlight: Boolean(seg.highlight),
          trailingSpace,
          wordIndex: wordIdx++,
        });
      }
    });

    return { tokens: list, totalWords: wordIdx };
  }, [segments]);

  useEffect(() => {
    const el = paragraphRef.current;
    if (!el || totalWords === 0) return;

    const setAllProgress = (value: number) => {
      for (let i = 0; i < totalWords; i++) {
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

      for (let i = 0; i < totalWords; i++) {
        const wordEl = wordRefs.current[i];
        if (!wordEl) continue;
        const wp = clamp01((progress * (totalWords + overlap) - i) / overlap);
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
  }, [totalWords]);

  return (
    <p ref={paragraphRef} className={`reveal-paragraph ${className}`}>
      {tokens.map((token) => {
        if (token.kind === "sprite") {
          return (
            <Fragment key={token.key}>
              <StaticInlineSprite {...token.sprite} />{" "}
            </Fragment>
          );
        }

        return (
          <Fragment key={token.key}>
            <span
              ref={(node) => {
                wordRefs.current[token.wordIndex] = node;
              }}
              className={`reveal-word ${token.highlight ? "is-highlight" : ""}`}
            >
              {token.word}
            </span>
            {token.trailingSpace}
          </Fragment>
        );
      })}
    </p>
  );
}
