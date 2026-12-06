import { describe, expect, it } from "vitest";
import { generateWorld } from "../src/sim/world";
import { DOWN_WINDOW, createState, emptyInput, spawnHorde, step, updateDowned } from "../src/sim/sim";
import { addWound, applyTourniquet, arterialOpen, updateVitals } from "../src/sim/survival";
import type { GameState } from "../src/sim/sim";
import type { World } from "../src/sim/world";

function fresh(seed = 4242): { w: World; s: GameState } {
  const w = generateWorld(seed);
  const s = createState(w);
  s.spawnTimer = 1e9;
  s.zombies = [];
  s.player.x = w.spawn.x + 400;
  s.player.y = w.spawn.y + 400;
  return { w, s };
}

describe("arterial wounds", () => {
  it("bleeds the player out far faster than a scratch of the same severity", () => {
    const cut = fresh();
    const artery = fresh();
    cut.s.player.wounds = [{ zone: 4, sev: 1, tourniquet: 0, arterial: false }];
    artery.s.player.wounds = [{ zone: 4, sev: 1, tourniquet: 0, arterial: true }];
    cut.s.vitals.bleeding = 1;
    artery.s.vitals.bleeding = 1;
    for (let i = 0; i < 60; i++) {
      updateVitals(cut.s, cut.w, 1);
      updateVitals(artery.s, artery.w, 1);
    }
    expect(artery.s.player.hp).toBeLessThan(cut.s.player.hp - 20);
    expect(arterialOpen(artery.s)).toBe(true);
    expect(arterialOpen(cut.s)).toBe(false);
  });

  it("a tourniquet stops it, and the wound stops counting as open", () => {
    const { w, s } = fresh();
    addWound(s, 5, 2, true);
    s.inventory.tourniquet = 1;
    expect(arterialOpen(s)).toBe(true);
    expect(applyTourniquet(s, 5)).toBe(true);
    expect(arterialOpen(s)).toBe(false);
    const before = s.player.hp;
    for (let i = 0; i < 30; i++) updateVitals(s, w, 1);
    expect(s.player.hp).toBeGreaterThan(before - 2);
  });

  it("kills an untreated arterial wound inside a minute of game time", () => {
    const { w, s } = fresh();
    addWound(s, 4, 1, true);
    let ticks = 0;
    while (s.player.hp > 0 && ticks < 600) {
      updateVitals(s, w, 1);
      ticks += 1;
    }
    expect(s.player.hp).toBeLessThanOrEqual(0);
    expect(ticks).toBeLessThan(120);
  });
});

describe("downed state", () => {
  it("puts a bleeding player at 12 hp on the ground, and gets them up once bleeding stops", () => {
    const { w, s } = fresh();
    s.player.hp = 10;
    addWound(s, 4, 1, true);
    s.vitals.bleeding = 1;
    updateDowned(s, 1 / 30);
    expect(s.downed).toBe(true);
    expect(s.downT).toBeCloseTo(DOWN_WINDOW, 5);

    s.inventory.tourniquet = 2;
    expect(applyTourniquet(s, 4)).toBe(true);
    updateVitals(s, w, 1 / 30);
    for (let i = 0; i < 400; i++) updateDowned(s, 1 / 30);
    expect(s.downed).toBe(false);
    expect(s.player.hp).toBeGreaterThanOrEqual(24);
  });

  it("dies once the 90-second window runs out", () => {
    const { w, s } = fresh();
    s.player.hp = 10;
    addWound(s, 4, 1, true);
    s.vitals.bleeding = 1;
    updateDowned(s, 0);
    expect(s.downed).toBe(true);
    let elapsed = 0;
    while (!s.dead && elapsed < 120) {
      updateDowned(s, 1);
      elapsed += 1;
    }
    expect(s.dead).toBe(true);
    expect(s.deathCause).toBe("Bled out on the pavement");
  });

  it("cannot attack or sprint while down", () => {
    const { w, s } = fresh();
    s.player.hp = 8;
    addWound(s, 4, 1);
    s.vitals.bleeding = 1;
    updateDowned(s, 0);
    const x0 = s.player.x;
    step(s, w, { ...emptyInput(), right: true, sprint: true, attack: true });
    const crawled = s.player.x - x0;
    expect(s.downed).toBe(true);
    expect(crawled).toBeLessThan(2);
  });
});

describe("day zero horde", () => {
  it("spawns the 08:00 wave as walkable infected when the clock reaches it", () => {
    const { w, s } = fresh(777);
    s.zombies = [];
    s.clock = 8 * 60 - 0.01;
    const before = s.zombies.length;
    // The timeline catches up one beat per tick, so the wave lands a few ticks
    // after the clock crosses 08:00 rather than skipping the morning.
    for (let i = 0; i < 16; i++) step(s, w, emptyInput());
    expect(s.dayZero.fired).toContain("horde-1");
    expect(s.zombies.length).toBeGreaterThan(before);
  });

  it("keeps the street quiet before the sighting beat", () => {
    const { w, s } = fresh(778);
    s.zombies = [];
    for (let i = 0; i < 300; i++) step(s, w, emptyInput());
    expect(s.clock).toBeLessThan(5 * 60 + 5);
    expect(s.zombies.length).toBe(0);
  });

  it("spawnHorde places infected on walkable ground around the player", () => {
    const { w, s } = fresh(779);
    s.zombies = [];
    const placed = spawnHorde(s, w, 6, "walker");
    expect(placed).toBeGreaterThan(0);
    for (const z of s.zombies) {
      expect(Number.isFinite(z.x)).toBe(true);
      expect(Number.isFinite(z.y)).toBe(true);
    }
  });
});
