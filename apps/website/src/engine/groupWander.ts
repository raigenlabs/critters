import {
  clampToViewport,
  type CharacterConfig,
  type CritterRuntimeState,
  type Point2D,
  type ViewportBounds,
} from "cursor-critters";

export interface RectBounds {
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
}

export interface GroupMemberProfile {
  readonly id: string;
  readonly role: "leader" | "follower";
  readonly baseSpeedPx: number;
  readonly turnRateRad: number;
  readonly followDistancePx: number;
  readonly lateralOffsetPx: number;
  readonly detourChance: number;
  readonly pauseChance: number;
  readonly scaleDesktop: number;
  readonly scaleMobile: number;
}

export interface SplineWindow {
  p0: Point2D;
  p1: Point2D;
  p2: Point2D;
  p3: Point2D;
  t: number;
  arcLengths: number[];
  totalLength: number;
}

export interface TrailSample {
  readonly x: number;
  readonly y: number;
  readonly headingRad: number;
  readonly cumDist: number;
}

export interface GroupMemberState {
  readonly character: CharacterConfig;
  readonly profile: GroupMemberProfile;
  readonly runtime: CritterRuntimeState;
  headingRad: number;
  currentSpeedPx: number;
  speedVariation: number;
  mode: "cruise" | "detour" | "pause";
  modeTimerMs: number;
  driftPhase: number;
  spline: SplineWindow;
  lastStepDx: number;
  lastStepDy: number;
  lastStepDist: number;
  isMoving: boolean;
}

export interface GroupWanderWorld {
  bounds: ViewportBounds;
  obstacles: readonly RectBounds[];
  members: GroupMemberState[];
  trail: TrailSample[];
  leaderCumDist: number;
  readonly random: () => number;
}

export const HERO_GROUP_PROFILES: readonly GroupMemberProfile[] = [
  {
    id: "oneko",
    role: "leader",
    baseSpeedPx: 78,
    turnRateRad: 2.35,
    followDistancePx: 0,
    lateralOffsetPx: 0,
    detourChance: 0,
    pauseChance: 0.22,
    scaleDesktop: 1.25,
    scaleMobile: 1,
  },
  {
    id: "inu",
    role: "follower",
    baseSpeedPx: 86,
    turnRateRad: 2.9,
    followDistancePx: 54,
    lateralOffsetPx: -26,
    detourChance: 0.18,
    pauseChance: 0.16,
    scaleDesktop: 1.25,
    scaleMobile: 1,
  },
  {
    id: "calico",
    role: "follower",
    baseSpeedPx: 74,
    turnRateRad: 2.25,
    followDistancePx: 78,
    lateralOffsetPx: 34,
    detourChance: 0.26,
    pauseChance: 0.24,
    scaleDesktop: 1.25,
    scaleMobile: 1,
  },
  {
    id: "tora",
    role: "follower",
    baseSpeedPx: 70,
    turnRateRad: 2.1,
    followDistancePx: 104,
    lateralOffsetPx: -22,
    detourChance: 0.2,
    pauseChance: 0.28,
    scaleDesktop: 1.25,
    scaleMobile: 1,
  },
  {
    id: "pikachu",
    role: "follower",
    baseSpeedPx: 82,
    turnRateRad: 2.75,
    followDistancePx: 66,
    lateralOffsetPx: 24,
    detourChance: 0.22,
    pauseChance: 0.2,
    scaleDesktop: 0.625,
    scaleMobile: 0.5,
  },
];

const SPLINE_SAMPLES = 16;
const MAX_TRAIL_LENGTH_PX = 360;
const SUBSTEP_MAX_MS = 20;

export function getMemberScale(profile: GroupMemberProfile, viewportWidth: number): number {
  return viewportWidth < 768 ? profile.scaleMobile : profile.scaleDesktop;
}

/**
 * Evaluates a centripetal Catmull-Rom spline (alpha = 0.5) between p1 and p2 for t in [0, 1].
 */
export function evaluateCatmullRom(
  p0: Point2D,
  p1: Point2D,
  p2: Point2D,
  p3: Point2D,
  t: number,
): Point2D {
  const clampedT = Math.max(0, Math.min(1, t));
  const dist = (a: Point2D, b: Point2D): number =>
    Math.max(1e-3, Math.sqrt(Math.hypot(b.x - a.x, b.y - a.y)));

  const t0 = 0;
  const t1 = t0 + dist(p0, p1);
  const t2 = t1 + dist(p1, p2);
  const t3 = t2 + dist(p2, p3);

  const u = t1 + clampedT * (t2 - t1);

  const lerpPt = (a: Point2D, b: Point2D, ta: number, tb: number, tu: number): Point2D => {
    const denom = Math.max(1e-5, tb - ta);
    const w1 = (tb - tu) / denom;
    const w2 = (tu - ta) / denom;
    return { x: a.x * w1 + b.x * w2, y: a.y * w1 + b.y * w2 };
  };

  const A1 = lerpPt(p0, p1, t0, t1, u);
  const A2 = lerpPt(p1, p2, t1, t2, u);
  const A3 = lerpPt(p2, p3, t2, t3, u);

  const B1 = lerpPt(A1, A2, t0, t2, u);
  const B2 = lerpPt(A2, A3, t1, t3, u);

  return lerpPt(B1, B2, t1, t2, u);
}

function buildArcLengthTable(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D): {
  arcLengths: number[];
  totalLength: number;
} {
  const arcLengths: number[] = [0];
  let prev = p1;
  let total = 0;

  for (let i = 1; i <= SPLINE_SAMPLES; i++) {
    const pt = evaluateCatmullRom(p0, p1, p2, p3, i / SPLINE_SAMPLES);
    total += Math.hypot(pt.x - prev.x, pt.y - prev.y);
    arcLengths.push(total);
    prev = pt;
  }

  return { arcLengths, totalLength: Math.max(1, total) };
}

function createSplineWindow(p0: Point2D, p1: Point2D, p2: Point2D, p3: Point2D): SplineWindow {
  const { arcLengths, totalLength } = buildArcLengthTable(p0, p1, p2, p3);
  return { p0, p1, p2, p3, t: 0, arcLengths, totalLength };
}

function advanceSplineT(spline: SplineWindow, distancePx: number): number {
  const currentArc = spline.t * spline.totalLength;
  const nextArc = Math.min(spline.totalLength, currentArc + distancePx);
  const table = spline.arcLengths;

  for (let i = 1; i < table.length; i++) {
    const a0 = table[i - 1] ?? 0;
    const a1 = table[i] ?? spline.totalLength;
    if (nextArc <= a1) {
      const segLen = Math.max(1e-4, a1 - a0);
      const frac = (nextArc - a0) / segLen;
      return ((i - 1 + frac) / SPLINE_SAMPLES);
    }
  }
  return 1;
}

function normalizeAngle(rad: number): number {
  let a = rad;
  while (a > Math.PI) a -= Math.PI * 2;
  while (a < -Math.PI) a += Math.PI * 2;
  return a;
}

function rotateToward(current: number, target: number, maxStep: number): number {
  const diff = normalizeAngle(target - current);
  if (Math.abs(diff) <= maxStep) return normalizeAngle(target);
  return normalizeAngle(current + Math.sign(diff) * maxStep);
}

function pushPointOutOfObstacles(
  pt: Point2D,
  obstacles: readonly RectBounds[],
  padding: number,
): Point2D {
  let { x, y } = pt;
  for (const obs of obstacles) {
    const left = obs.x - padding;
    const right = obs.x + obs.width + padding;
    const top = obs.y - padding;
    const bottom = obs.y + obs.height + padding;

    if (x > left && x < right && y > top && y < bottom) {
      const dLeft = x - left;
      const dRight = right - x;
      const dTop = y - top;
      const dBottom = bottom - y;
      const minD = Math.min(dLeft, dRight, dTop, dBottom);

      if (minD === dLeft) x = left;
      else if (minD === dRight) x = right;
      else if (minD === dTop) y = top;
      else y = bottom;
    }
  }
  return { x, y };
}

function generateNextWaypoint(
  from: Point2D,
  prevFrom: Point2D,
  bounds: ViewportBounds,
  obstacles: readonly RectBounds[],
  margin: number,
  random: () => number,
): Point2D {
  const baseHeading = Math.atan2(from.y - prevFrom.y, from.x - prevFrom.x);
  const centerX = bounds.width * 0.5;
  const centerY = bounds.height * 0.55;

  // Gently bias turns inward when approaching the hero perimeter.
  const edgeProximityX = Math.abs(from.x - centerX) / Math.max(1, bounds.width * 0.5);
  const edgeProximityY = Math.abs(from.y - centerY) / Math.max(1, bounds.height * 0.5);
  const edgeFactor = Math.max(edgeProximityX, edgeProximityY);

  const toCenterAngle = Math.atan2(centerY - from.y, centerX - from.x);
  const randomTurn = (random() - 0.5) * 2 * (Math.PI * 0.42);
  let heading = baseHeading + randomTurn;

  if (edgeFactor > 0.55) {
    const blend = Math.min(0.65, (edgeFactor - 0.55) * 1.4);
    heading = rotateToward(heading, toCenterAngle, Math.PI * blend);
  }

  const minStep = Math.min(bounds.width, bounds.height) < 520 ? 58 : 88;
  const maxStep = Math.min(bounds.width, bounds.height) < 520 ? 112 : 172;
  const stepLen = minStep + random() * (maxStep - minStep);

  const rawX = from.x + Math.cos(heading) * stepLen;
  const rawY = from.y + Math.sin(heading) * stepLen;

  const minX = Math.min(margin, bounds.width * 0.4);
  const maxX = Math.max(minX, bounds.width - minX);
  const minY = Math.min(margin, bounds.height * 0.4);
  const maxY = Math.max(minY, bounds.height - minY);

  const clamped: Point2D = {
    x: Math.min(maxX, Math.max(minX, rawX)),
    y: Math.min(maxY, Math.max(minY, rawY)),
  };

  return pushPointOutOfObstacles(clamped, obstacles, margin * 0.75);
}

/**
 * Computes smooth repulsive steering away from hero boundaries and UI obstacle rects.
 */
export function computeEnvironmentSteering(
  x: number,
  y: number,
  bounds: ViewportBounds,
  obstacles: readonly RectBounds[],
  margin: number,
): Point2D {
  let steerX = 0;
  let steerY = 0;

  const boundaryPad = Math.max(28, margin * 1.4);
  if (x < boundaryPad) steerX += (boundaryPad - x) / boundaryPad;
  if (x > bounds.width - boundaryPad) steerX -= (x - (bounds.width - boundaryPad)) / boundaryPad;
  if (y < boundaryPad) steerY += (boundaryPad - y) / boundaryPad;
  if (y > bounds.height - boundaryPad) steerY -= (y - (bounds.height - boundaryPad)) / boundaryPad;

  const obsPad = Math.max(22, margin * 0.9);
  for (const obs of obstacles) {
    const cx = Math.max(obs.x, Math.min(x, obs.x + obs.width));
    const cy = Math.max(obs.y, Math.min(y, obs.y + obs.height));
    const dx = x - cx;
    const dy = y - cy;
    const dist = Math.hypot(dx, dy);

    if (dist < obsPad) {
      if (dist > 0.01) {
        const strength = ((obsPad - dist) / obsPad) * 1.85;
        steerX += (dx / dist) * strength;
        steerY += (dy / dist) * strength;
      } else {
        const centerX = obs.x + obs.width * 0.5;
        const centerY = obs.y + obs.height * 0.5;
        const outAngle = Math.atan2(y - centerY, x - centerX);
        steerX += Math.cos(outAngle) * 2;
        steerY += Math.sin(outAngle) * 2;
      }
    }
  }

  return { x: steerX, y: steerY };
}

function makeRuntimeState(character: CharacterConfig, x: number, y: number): CritterRuntimeState {
  return {
    x,
    y,
    vx: 0,
    vy: 0,
    targetX: x,
    targetY: y,
    direction: "S",
    animation: character.defaultAnimation,
    frameIndex: 0,
    elapsedInFrameMs: 0,
    idleElapsedMs: 0,
    specialIdleIndex: 0,
    specialIdleElapsedMs: 0,
    gaitDistancePx: 0,
    alertRemainingMs: 0,
    activeAction: null,
    nextIdleActionInMs: null,
    lastIdleAction: null,
    wanderTimerMs: 0,
    hasPointer: false,
  };
}

function sampleTrailAtDistance(trail: readonly TrailSample[], targetCumDist: number): TrailSample | null {
  if (trail.length === 0) return null;
  if (targetCumDist <= trail[0]!.cumDist) return trail[0]!;
  const last = trail[trail.length - 1]!;
  if (targetCumDist >= last.cumDist) return last;

  for (let i = trail.length - 1; i > 0; i--) {
    const a = trail[i - 1]!;
    const b = trail[i]!;
    if (targetCumDist >= a.cumDist && targetCumDist <= b.cumDist) {
      const span = Math.max(1e-4, b.cumDist - a.cumDist);
      const t = (targetCumDist - a.cumDist) / span;
      return {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        headingRad: rotateToward(a.headingRad, b.headingRad, Math.PI * t),
        cumDist: targetCumDist,
      };
    }
  }
  return last;
}

export function createGroupWanderWorld(
  characters: readonly { character: CharacterConfig; profile: GroupMemberProfile }[],
  bounds: ViewportBounds,
  obstacles: readonly RectBounds[] = [],
  random: () => number = Math.random,
): GroupWanderWorld {
  const safeW = Math.max(160, bounds.width);
  const safeH = Math.max(160, bounds.height);

  // Pick a pleasant open starting area near lower-left / side margin of the hero.
  const startBase: Point2D = pushPointOutOfObstacles(
    {
      x: Math.min(safeW * 0.2, 220),
      y: Math.max(safeH * 0.72, safeH - 150),
    },
    obstacles,
    28,
  );

  const members: GroupMemberState[] = characters.map(({ character, profile }, idx) => {
    const angle = idx * 1.15;
    const offsetR = idx === 0 ? 0 : 28 + idx * 12;
    const startPt = pushPointOutOfObstacles(
      {
        x: Math.max(36, Math.min(safeW - 36, startBase.x + Math.cos(angle) * offsetR)),
        y: Math.max(36, Math.min(safeH - 36, startBase.y + Math.sin(angle) * offsetR * 0.6)),
      },
      obstacles,
      24,
    );

    const p0: Point2D = { x: startPt.x - 40, y: startPt.y + 12 };
    const p1: Point2D = startPt;
    const p2 = generateNextWaypoint(p1, p0, { width: safeW, height: safeH }, obstacles, 36, random);
    const p3 = generateNextWaypoint(p2, p1, { width: safeW, height: safeH }, obstacles, 36, random);

    return {
      character,
      profile,
      runtime: makeRuntimeState(character, startPt.x, startPt.y),
      headingRad: Math.atan2(p2.y - p1.y, p2.x - p1.x),
      currentSpeedPx: profile.baseSpeedPx * 0.75,
      speedVariation: 0.92 + random() * 0.2,
      mode: "cruise",
      modeTimerMs: 3200 + random() * 4500,
      driftPhase: random() * Math.PI * 2,
      spline: createSplineWindow(p0, p1, p2, p3),
      lastStepDx: 0,
      lastStepDy: 0,
      lastStepDist: 0,
      isMoving: false,
    };
  });

  const leader = members[0];
  const initialTrail: TrailSample[] = leader
    ? [
        {
          x: leader.runtime.x,
          y: leader.runtime.y,
          headingRad: leader.headingRad,
          cumDist: 0,
        },
      ]
    : [];

  return {
    bounds: { width: safeW, height: safeH },
    obstacles,
    members,
    trail: initialTrail,
    leaderCumDist: 0,
    random,
  };
}

function advanceSplineFollower(
  member: GroupMemberState,
  world: GroupWanderWorld,
  dtSec: number,
  margin: number,
): Point2D {
  const stepDist = member.currentSpeedPx * dtSec;
  member.spline.t = advanceSplineT(member.spline, stepDist);

  if (member.spline.t >= 0.995) {
    const nextP3 = generateNextWaypoint(
      member.spline.p3,
      member.spline.p2,
      world.bounds,
      world.obstacles,
      margin,
      world.random,
    );
    member.spline = createSplineWindow(
      member.spline.p1,
      member.spline.p2,
      member.spline.p3,
      nextP3,
    );
  }

  return evaluateCatmullRom(
    member.spline.p0,
    member.spline.p1,
    member.spline.p2,
    member.spline.p3,
    member.spline.t,
  );
}

function stepSubframe(world: GroupWanderWorld, deltaMs: number): void {
  const dtSec = Math.max(0.001, deltaMs / 1000);
  const rand = world.random;
  const leader = world.members[0];
  if (!leader) return;

  const isMobile = world.bounds.width < 768;
  const minSep = isMobile ? 32 : 42;

  for (let i = 0; i < world.members.length; i++) {
    const member = world.members[i]!;
    const scale = getMemberScale(member.profile, world.bounds.width);
    const charW = member.character.frameWidth * scale;
    const charH = member.character.frameHeight * scale;
    const margin = Math.max(28, Math.max(charW, charH) * 0.65);

    member.driftPhase += dtSec * (0.45 + i * 0.09);
    member.modeTimerMs -= deltaMs;

    if (member.modeTimerMs <= 0) {
      if (member.mode === "pause") {
        member.mode = "cruise";
        member.modeTimerMs = 4500 + rand() * 5500;
        member.speedVariation = 0.86 + rand() * 0.26;
      } else if (member.mode === "detour") {
        member.mode = "cruise";
        member.modeTimerMs = 5000 + rand() * 6000;
      } else {
        const roll = rand();
        if (roll < member.profile.pauseChance) {
          member.mode = "pause";
          member.modeTimerMs = 1400 + rand() * 2200;
        } else if (member.profile.role === "follower" && roll < member.profile.pauseChance + member.profile.detourChance) {
          member.mode = "detour";
          member.modeTimerMs = 2600 + rand() * 2600;
          const p0: Point2D = {
            x: member.runtime.x - Math.cos(member.headingRad) * 32,
            y: member.runtime.y - Math.sin(member.headingRad) * 32,
          };
          const p1: Point2D = { x: member.runtime.x, y: member.runtime.y };
          const p2 = generateNextWaypoint(p1, p0, world.bounds, world.obstacles, margin, rand);
          const p3 = generateNextWaypoint(p2, p1, world.bounds, world.obstacles, margin, rand);
          member.spline = createSplineWindow(p0, p1, p2, p3);
        } else {
          member.modeTimerMs = 3500 + rand() * 4500;
          member.speedVariation = 0.86 + rand() * 0.26;
        }
      }
    }

    let desiredHeading = member.headingRad;
    let targetSpeed = member.profile.baseSpeedPx * member.speedVariation;

    if (member.mode === "pause") {
      targetSpeed = 0;
    } else if (member.profile.role === "leader" || member.mode === "detour") {
      const lookPt = advanceSplineFollower(member, world, dtSec, margin);
      const dx = lookPt.x - member.runtime.x;
      const dy = lookPt.y - member.runtime.y;
      if (Math.hypot(dx, dy) > 1) {
        desiredHeading = Math.atan2(dy, dx);
      }
    } else {
      // Follower cruising behind leader's trail with organic breathing & lateral offset.
      const spreadWave =
        Math.sin(member.driftPhase) * 16 + Math.cos(member.driftPhase * 0.618) * 12;
      const lateralWave = Math.sin(member.driftPhase * 0.77 + i) * 14;
      const desiredTrailDist = Math.max(
        24,
        world.leaderCumDist - (member.profile.followDistancePx + spreadWave),
      );
      const sample = sampleTrailAtDistance(world.trail, desiredTrailDist);

      const baseX = sample ? sample.x : leader.runtime.x;
      const baseY = sample ? sample.y : leader.runtime.y;
      const trailHeading = sample ? sample.headingRad : leader.headingRad;

      const perpX = -Math.sin(trailHeading);
      const perpY = Math.cos(trailHeading);
      const lat = member.profile.lateralOffsetPx + lateralWave;

      const targetPt = pushPointOutOfObstacles(
        { x: baseX + perpX * lat, y: baseY + perpY * lat },
        world.obstacles,
        margin * 0.7,
      );

      const dx = targetPt.x - member.runtime.x;
      const dy = targetPt.y - member.runtime.y;
      const dist = Math.hypot(dx, dy);

      if (dist > 4) {
        desiredHeading = Math.atan2(dy, dx);
      }

      if (leader.mode === "pause" && dist < 34) {
        targetSpeed = 0;
      } else if (dist > 90) {
        targetSpeed *= 1.18;
      } else if (dist < 22) {
        targetSpeed *= 0.45;
      }
    }

    // Smooth steering from boundaries, obstacles, and companion separation.
    const envSteer = computeEnvironmentSteering(
      member.runtime.x,
      member.runtime.y,
      world.bounds,
      world.obstacles,
      margin,
    );

    let sepX = 0;
    let sepY = 0;
    for (let j = 0; j < world.members.length; j++) {
      if (i === j) continue;
      const other = world.members[j]!;
      const dx = member.runtime.x - other.runtime.x;
      const dy = member.runtime.y - other.runtime.y;
      const d = Math.hypot(dx, dy);
      if (d > 0.01 && d < minSep) {
        const push = ((minSep - d) / minSep) * 1.4;
        sepX += (dx / d) * push;
        sepY += (dy / d) * push;
      }
    }

    if (targetSpeed > 2) {
      const steerVecX = Math.cos(desiredHeading) + envSteer.x + sepX;
      const steerVecY = Math.sin(desiredHeading) + envSteer.y + sepY;
      if (Math.hypot(steerVecX, steerVecY) > 0.05) {
        desiredHeading = Math.atan2(steerVecY, steerVecX);
      }
      member.headingRad = rotateToward(
        member.headingRad,
        desiredHeading,
        member.profile.turnRateRad * dtSec,
      );
    }

    // Gradual acceleration / deceleration.
    const accelRate = targetSpeed > member.currentSpeedPx ? 110 : 140;
    const speedDiff = targetSpeed - member.currentSpeedPx;
    const maxSpeedDelta = accelRate * dtSec;
    if (Math.abs(speedDiff) <= maxSpeedDelta) {
      member.currentSpeedPx = targetSpeed;
    } else {
      member.currentSpeedPx += Math.sign(speedDiff) * maxSpeedDelta;
    }

    const stepPx = member.currentSpeedPx * dtSec;
    if (stepPx > 0.05) {
      const prevX = member.runtime.x;
      const prevY = member.runtime.y;
      const nextX = prevX + Math.cos(member.headingRad) * stepPx;
      const nextY = prevY + Math.sin(member.headingRad) * stepPx;
      const clamped = clampToViewport(nextX, nextY, world.bounds, charW, charH, 6);

      const moveDx = clamped.x - prevX;
      const moveDy = clamped.y - prevY;
      const moveDist = Math.hypot(moveDx, moveDy);

      member.runtime.x = clamped.x;
      member.runtime.y = clamped.y;
      member.runtime.vx = moveDx / dtSec;
      member.runtime.vy = moveDy / dtSec;
      member.lastStepDx += moveDx;
      member.lastStepDy += moveDy;
      member.lastStepDist += moveDist;
      member.isMoving = moveDist > 0.02;

      if (i === 0 && moveDist > 0.05) {
        world.leaderCumDist += moveDist;
        const lastSample = world.trail[world.trail.length - 1];
        if (!lastSample || world.leaderCumDist - lastSample.cumDist >= 6) {
          world.trail.push({
            x: clamped.x,
            y: clamped.y,
            headingRad: member.headingRad,
            cumDist: world.leaderCumDist,
          });
          const cutoff = world.leaderCumDist - MAX_TRAIL_LENGTH_PX;
          while (world.trail.length > 2 && world.trail[1]!.cumDist < cutoff) {
            world.trail.shift();
          }
        }
      }
    } else {
      member.runtime.vx = 0;
      member.runtime.vy = 0;
    }
  }
}

/**
 * Advances the entire group simulation by `deltaMs` using delta-time substeps
 * so trajectories stay consistent across 30Hz, 60Hz, 120Hz, and 144Hz displays.
 */
export function stepGroupWanderWorld(world: GroupWanderWorld, deltaMs: number): void {
  const safeDelta = Math.min(100, Math.max(0, deltaMs));
  for (const member of world.members) {
    member.lastStepDx = 0;
    member.lastStepDy = 0;
    member.lastStepDist = 0;
    member.isMoving = false;
  }

  if (safeDelta <= 0) return;

  let remaining = safeDelta;
  while (remaining > 0) {
    const chunk = Math.min(SUBSTEP_MAX_MS, remaining);
    stepSubframe(world, chunk);
    remaining -= chunk;
  }
}
