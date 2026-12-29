import { useEffect, useRef, type RefObject } from "react";
import {
  defaultSpriteLoader,
  getCharacterById,
  oneko,
  stepAnimation,
  type CharacterConfig,
  type SpriteRect,
} from "cursor-critters";
import {
  createGroupWanderWorld,
  getMemberScale,
  HERO_GROUP_PROFILES,
  stepGroupWanderWorld,
  type GroupMemberProfile,
  type GroupWanderWorld,
  type RectBounds,
} from "../engine/groupWander";

interface HeroGroupCrittersProps {
  readonly containerRef: RefObject<HTMLElement | null>;
  readonly zIndex?: number;
}

const OBSTACLE_SELECTOR =
  ".label-box, .hero-h1, .hero-subline, .hero-install-box, .hero-actions, .hero-blurb, .hero-decor-critter-left, .hero-decor-critter-right";

const MAX_FRAME_DELTA_MS = 50;

function resolveHeroCharacters(): readonly {
  character: CharacterConfig;
  profile: GroupMemberProfile;
}[] {
  const list: { character: CharacterConfig; profile: GroupMemberProfile }[] = [];
  for (const profile of HERO_GROUP_PROFILES) {
    const character = getCharacterById(profile.id) ?? (profile.id === "oneko" ? oneko : undefined);
    if (character) {
      list.push({ character, profile });
    }
  }
  return list;
}

function measureObstacles(container: HTMLElement): RectBounds[] {
  const containerRect = container.getBoundingClientRect();
  const nodes = container.querySelectorAll(OBSTACLE_SELECTOR);
  const obstacles: RectBounds[] = [];

  for (const node of nodes) {
    const rect = node.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) continue;
    obstacles.push({
      x: rect.left - containerRect.left,
      y: rect.top - containerRect.top,
      width: rect.width,
      height: rect.height,
    });
  }
  return obstacles;
}

function drawCrispSprite(
  ctx: CanvasRenderingContext2D,
  image: HTMLImageElement,
  rect: SpriteRect,
  x: number,
  y: number,
  scale: number,
  anchorX = 0.5,
  anchorY = 0.5,
): void {
  const drawW = Math.round(rect.sw * scale);
  const drawH = Math.round(rect.sh * scale);
  const drawX = Math.round(x - drawW * anchorX);
  const drawY = Math.round(y - drawH * anchorY);

  ctx.imageSmoothingEnabled = false;
  if (rect.flipX) {
    ctx.save();
    ctx.translate(drawX + drawW, drawY);
    ctx.scale(-1, 1);
    ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, 0, 0, drawW, drawH);
    ctx.restore();
  } else {
    ctx.drawImage(image, rect.sx, rect.sy, rect.sw, rect.sh, drawX, drawY, drawW, drawH);
  }
}

/**
 * Renders an autonomous, spline-guided group of pixel-art companions wandering
 * inside the hero section using a single coordinated Canvas 2D RAF loop.
 */
export function HeroGroupCritters({ containerRef, zIndex = 1 }: HeroGroupCrittersProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    const membersConfig = resolveHeroCharacters();
    if (membersConfig.length === 0) return;

    let destroyed = false;
    let rafId: number | null = null;
    let lastTimestamp: number | null = null;
    let cssWidth = 0;
    let cssHeight = 0;
    let currentDpr = 1;

    const images = new Map<string, HTMLImageElement>();

    const initialRect = container.getBoundingClientRect();
    const world: GroupWanderWorld = createGroupWanderWorld(
      membersConfig,
      { width: Math.max(1, initialRect.width), height: Math.max(1, initialRect.height) },
      measureObstacles(container),
    );

    const motionQuery =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;
    let prefersReducedMotion = motionQuery?.matches ?? false;

    const syncBounds = (): void => {
      const rect = container.getBoundingClientRect();
      const safeW = Math.max(1, Math.floor(rect.width));
      const safeH = Math.max(1, Math.floor(rect.height));
      const dpr = Math.max(1, window.devicePixelRatio || 1);

      if (cssWidth !== safeW || cssHeight !== safeH || currentDpr !== dpr) {
        cssWidth = safeW;
        cssHeight = safeH;
        currentDpr = dpr;
        canvas.width = Math.floor(safeW * dpr);
        canvas.height = Math.floor(safeH * dpr);
        canvas.style.width = `${safeW}px`;
        canvas.style.height = `${safeH}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        ctx.imageSmoothingEnabled = false;
      }

      world.bounds = { width: safeW, height: safeH };
      world.obstacles = measureObstacles(container);
    };

    const renderFrame = (deltaMs: number): void => {
      ctx.clearRect(0, 0, cssWidth, cssHeight);

      if (!prefersReducedMotion && deltaMs > 0) {
        stepGroupWanderWorld(world, deltaMs);
      }

      // Draw back-to-front by vertical position so companions overlap naturally.
      const sorted = [...world.members].sort((a, b) => a.runtime.y - b.runtime.y);

      for (const member of sorted) {
        const img = images.get(member.character.id);
        if (!img) continue;

        const rect = stepAnimation(
          member.runtime,
          member.character,
          {
            dx: member.lastStepDx,
            dy: member.lastStepDy,
            distance: member.lastStepDist,
            isMoving: prefersReducedMotion ? false : member.isMoving,
            isRunning: false,
          },
          prefersReducedMotion ? 0 : deltaMs,
          {
            idleTimeoutMs: 3200,
            ...(prefersReducedMotion ? { overrideAnimation: "idle" } : {}),
          },
          img.naturalWidth,
        );

        if (!rect) continue;

        const scale = getMemberScale(member.profile, world.bounds.width);
        const anchor = member.character.settings?.anchor;
        drawCrispSprite(
          ctx,
          img,
          rect,
          member.runtime.x,
          member.runtime.y,
          scale,
          anchor?.x ?? 0.5,
          anchor?.y ?? 0.5,
        );
      }
    };

    const stopLoop = (): void => {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      lastTimestamp = null;
    };

    const tick = (timestamp: number): void => {
      if (destroyed || prefersReducedMotion || document.hidden) {
        rafId = null;
        return;
      }

      const rawDelta = lastTimestamp === null ? 16 : timestamp - lastTimestamp;
      lastTimestamp = timestamp;
      const deltaMs = Math.min(MAX_FRAME_DELTA_MS, Math.max(0, rawDelta));

      syncBounds();
      renderFrame(deltaMs);
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = (): void => {
      if (destroyed || prefersReducedMotion || document.hidden || rafId !== null) return;
      lastTimestamp = null;
      rafId = window.requestAnimationFrame(tick);
    };

    // Load all sprite sheets via cursor-critters' shared SpriteLoader.
    for (const { character } of membersConfig) {
      void defaultSpriteLoader
        .load(character.spriteUrl)
        .then((img) => {
          if (destroyed) return;
          images.set(character.id, img);
          if (prefersReducedMotion) {
            syncBounds();
            renderFrame(0);
          }
        })
        .catch(() => {
          // Ignore individual sprite load failure without crashing the group.
        });
    }

    const handleResize = (): void => {
      syncBounds();
      if (prefersReducedMotion) {
        renderFrame(0);
      }
    };

    const handleVisibilityChange = (): void => {
      if (document.hidden) {
        stopLoop();
      } else if (!prefersReducedMotion) {
        startLoop();
      }
    };

    const handleMotionChange = (event: MediaQueryListEvent): void => {
      prefersReducedMotion = event.matches;
      if (prefersReducedMotion) {
        stopLoop();
        syncBounds();
        renderFrame(0);
      } else {
        startLoop();
      }
    };

    const resizeObserver =
      typeof ResizeObserver === "function" ? new ResizeObserver(handleResize) : null;
    resizeObserver?.observe(container);

    window.addEventListener("resize", handleResize, { passive: true });
    document.addEventListener("visibilitychange", handleVisibilityChange);
    motionQuery?.addEventListener("change", handleMotionChange);

    syncBounds();
    if (prefersReducedMotion) {
      renderFrame(0);
    } else {
      startLoop();
    }

    return () => {
      destroyed = true;
      stopLoop();
      resizeObserver?.disconnect();
      window.removeEventListener("resize", handleResize);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
      motionQuery?.removeEventListener("change", handleMotionChange);
      ctx.clearRect(0, 0, cssWidth, cssHeight);
    };
  }, [containerRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      style={{
        position: "absolute",
        inset: 0,
        pointerEvents: "none",
        zIndex,
      }}
    />
  );
}
