import { describe, expect, it } from "vitest";
import { getCharacterById, oneko } from "cursor-critters";
import {
  computeEnvironmentSteering,
  createGroupWanderWorld,
  evaluateCatmullRom,
  HERO_GROUP_PROFILES,
  pickMacroDestination,
  resizeGroupWanderWorld,
  stepGroupWanderWorld,
  type RectBounds,
} from "../groupWander";

function createSeededRandom(seed = 42): () => number {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 0x100000000;
  };
}

function buildTestMembers() {
  return HERO_GROUP_PROFILES.map((profile) => {
    const character = getCharacterById(profile.id) ?? oneko;
    return { character, profile };
  });
}

describe("groupWander", () => {
  it("evaluates Catmull-Rom splines continuously from p1 to p2", () => {
    const p0 = { x: 0, y: 0 };
    const p1 = { x: 100, y: 50 };
    const p2 = { x: 220, y: 120 };
    const p3 = { x: 300, y: 60 };

    const start = evaluateCatmullRom(p0, p1, p2, p3, 0);
    const mid = evaluateCatmullRom(p0, p1, p2, p3, 0.5);
    const end = evaluateCatmullRom(p0, p1, p2, p3, 1);

    expect(start.x).toBeCloseTo(p1.x, 3);
    expect(start.y).toBeCloseTo(p1.y, 3);
    expect(end.x).toBeCloseTo(p2.x, 3);
    expect(end.y).toBeCloseTo(p2.y, 3);
    expect(mid.x).toBeGreaterThan(p1.x);
    expect(mid.x).toBeLessThan(p2.x);
  });

  it("produces smooth curved leader motion without abrupt jumps or DVD bounces", () => {
    const world = createGroupWanderWorld(
      buildTestMembers(),
      { width: 1200, height: 640 },
      [{ x: 320, y: 120, width: 560, height: 260 }],
      createSeededRandom(123),
    );

    const leader = world.members[0]!;
    let prevHeading = leader.headingRad;
    let maxTurnPerStep = 0;

    for (let i = 0; i < 300; i++) {
      const prevX = leader.runtime.x;
      const prevY = leader.runtime.y;
      stepGroupWanderWorld(world, 16);

      const stepDist = Math.hypot(leader.runtime.x - prevX, leader.runtime.y - prevY);
      expect(stepDist).toBeLessThan(5);

      let diff = leader.headingRad - prevHeading;
      while (diff > Math.PI) diff -= Math.PI * 2;
      while (diff < -Math.PI) diff += Math.PI * 2;
      maxTurnPerStep = Math.max(maxTurnPerStep, Math.abs(diff));
      prevHeading = leader.headingRad;
    }

    // Bounded turn rate (~2.35 rad/s * 0.016s ~= 0.038 rad) ensures no sharp bounces.
    expect(maxTurnPerStep).toBeLessThan(0.08);
    expect(world.leaderCumDist).toBeGreaterThan(120);
  });

  it("keeps all 5 companions inside desktop and mobile hero bounds", () => {
    const viewports = [
      { width: 1280, height: 660 },
      { width: 375, height: 560 },
    ];

    for (const bounds of viewports) {
      const world = createGroupWanderWorld(
        buildTestMembers(),
        bounds,
        [{ x: bounds.width * 0.25, y: 120, width: bounds.width * 0.5, height: 200 }],
        createSeededRandom(99),
      );

      for (let i = 0; i < 240; i++) {
        stepGroupWanderWorld(world, 16);
        for (const member of world.members) {
          expect(member.runtime.x).toBeGreaterThanOrEqual(0);
          expect(member.runtime.x).toBeLessThanOrEqual(bounds.width);
          expect(member.runtime.y).toBeGreaterThanOrEqual(0);
          expect(member.runtime.y).toBeLessThanOrEqual(bounds.height);
        }
      }
    }
  });

  it("steers followers behind the leader while preventing excessive overlap", () => {
    const world = createGroupWanderWorld(
      buildTestMembers(),
      { width: 1200, height: 640 },
      [],
      createSeededRandom(7),
    );

    const spreadHistory: number[] = [];

    for (let i = 0; i < 360; i++) {
      stepGroupWanderWorld(world, 16);

      let totalPairDist = 0;
      let pairCount = 0;
      for (let a = 0; a < world.members.length; a++) {
        for (let b = a + 1; b < world.members.length; b++) {
          const d = Math.hypot(
            world.members[a]!.runtime.x - world.members[b]!.runtime.x,
            world.members[a]!.runtime.y - world.members[b]!.runtime.y,
          );
          totalPairDist += d;
          pairCount++;
        }
      }
      if (i > 60) {
        spreadHistory.push(totalPairDist / pairCount);
      }
    }

    const avgSpread = spreadHistory.reduce((acc, v) => acc + v, 0) / spreadHistory.length;
    expect(avgSpread).toBeGreaterThan(28);
    expect(avgSpread).toBeLessThan(260);
  });

  it("applies inward boundary steering and outward obstacle steering", () => {
    const bounds = { width: 800, height: 600 };
    const obstacles: RectBounds[] = [{ x: 300, y: 200, width: 200, height: 150 }];

    const leftEdge = computeEnvironmentSteering(10, 300, bounds, obstacles, 30);
    expect(leftEdge.x).toBeGreaterThan(0);

    const rightEdge = computeEnvironmentSteering(790, 300, bounds, obstacles, 30);
    expect(rightEdge.x).toBeLessThan(0);

    const nearObstacleTop = computeEnvironmentSteering(400, 192, bounds, obstacles, 30);
    expect(nearObstacleTop.y).toBeLessThan(0);
  });

  it("maintains consistent motion across 30Hz, 60Hz, and 120Hz frame rates", () => {
    const runAtFrameStep = (stepMs: number, steps: number) => {
      const world = createGroupWanderWorld(
        buildTestMembers(),
        { width: 1000, height: 600 },
        [],
        createSeededRandom(555),
      );
      for (let i = 0; i < steps; i++) {
        stepGroupWanderWorld(world, stepMs);
      }
      return world;
    };

    const w30 = runAtFrameStep(1000 / 30, 60);
    const w60 = runAtFrameStep(1000 / 60, 120);
    const w120 = runAtFrameStep(1000 / 120, 240);

    expect(Math.abs(w30.leaderCumDist - w60.leaderCumDist)).toBeLessThan(25);
    expect(Math.abs(w60.leaderCumDist - w120.leaderCumDist)).toBeLessThan(15);
  });

  it("explores left, right, upper, lower, and central regions across the full hero", () => {
    const bounds = { width: 1200, height: 640 };
    const world = createGroupWanderWorld(buildTestMembers(), bounds, [], createSeededRandom(314));
    const leader = world.members[0]!;

    let minX = leader.runtime.x;
    let maxX = leader.runtime.x;
    let minY = leader.runtime.y;
    let maxY = leader.runtime.y;
    let visitedCenter = false;

    // Simulate ~45 seconds of roaming across the hero.
    for (let i = 0; i < 2700; i++) {
      stepGroupWanderWorld(world, 16);
      minX = Math.min(minX, leader.runtime.x);
      maxX = Math.max(maxX, leader.runtime.x);
      minY = Math.min(minY, leader.runtime.y);
      maxY = Math.max(maxY, leader.runtime.y);

      if (
        leader.runtime.x > bounds.width * 0.3 &&
        leader.runtime.x < bounds.width * 0.7 &&
        leader.runtime.y > bounds.height * 0.25 &&
        leader.runtime.y < bounds.height * 0.75
      ) {
        visitedCenter = true;
      }
    }

    expect(minX).toBeLessThan(bounds.width * 0.3);
    expect(maxX).toBeGreaterThan(bounds.width * 0.65);
    expect(minY).toBeLessThan(bounds.height * 0.35);
    expect(maxY).toBeGreaterThan(bounds.height * 0.65);
    expect(visitedCenter).toBe(true);
  });

  it("picks distant macro destinations across the 3x3 hero grid and handles resize", () => {
    const bounds = { width: 1200, height: 640 };
    const counts = new Array<number>(9).fill(0);
    const rand = createSeededRandom(2026);
    const first = pickMacroDestination(
      { x: 120, y: 520 },
      bounds,
      [],
      36,
      36,
      counts,
      6,
      rand,
    );

    expect(first.regionIndex).not.toBe(6);
    expect(Math.hypot(first.target.x - 120, first.target.y - 520)).toBeGreaterThan(250);

    const world = createGroupWanderWorld(buildTestMembers(), bounds, [], rand);
    resizeGroupWanderWorld(world, { width: 375, height: 520 }, []);
    for (const member of world.members) {
      expect(member.runtime.x).toBeGreaterThanOrEqual(0);
      expect(member.runtime.x).toBeLessThanOrEqual(375);
      expect(member.runtime.y).toBeGreaterThanOrEqual(0);
      expect(member.runtime.y).toBeLessThanOrEqual(520);
      expect(member.macroTarget.x).toBeLessThanOrEqual(375);
      expect(member.macroTarget.y).toBeLessThanOrEqual(520);
    }
  });
});
