import { describe, expect, it } from "vitest";
import {
  DAY_ZERO_BEATS,
  createDayZero,
  dayZeroClock,
  dayZeroLeft,
  normalizeClock,
  tickDayZero,
} from "../src/sim/dayzero";

describe("day zero timeline", () => {
  it("starts at the 04:00 beat with nothing fired", () => {
    const dz = createDayZero();
    expect(dz.active).toBe(true);
    expect(dz.fired).toEqual([]);
    expect(dz.objective).toBe(DAY_ZERO_BEATS[0]!.objective);
    expect(dz.waves).toBe(0);
  });

  it("fires every beat exactly once, in order, across the morning", () => {
    const dz = createDayZero();
    const fired: string[] = [];
    for (let m = 0; m <= 1440; m += 1) {
      const t = tickDayZero(dz, m, 0, 0);
      if (t.beat) fired.push(t.beat.key);
    }
    expect(fired).toEqual(DAY_ZERO_BEATS.map((b) => b.key));
    // second pass over the whole day changes nothing
    for (let m = 0; m <= 1440; m += 1) {
      const t = tickDayZero(dz, m, 0, 0);
      expect(t.beat).toBeNull();
    }
    expect(dz.fired.length).toBe(DAY_ZERO_BEATS.length);
  });

  it("catches up one beat per tick after a clock jump and never skips or double-fires", () => {
    const dz = createDayZero();
    // one huge jump: straight to 08:05
    let t = tickDayZero(dz, 8 * 60 + 5, 0, 0);
    expect(t.beat?.key).toBe("wake");
    const seen: string[] = [];
    for (let i = 0; i < 20; i++) {
      t = tickDayZero(dz, 8 * 60 + 5, 0, 0);
      if (t.beat) seen.push(t.beat.key);
      else break;
    }
    expect(seen).toEqual(["radio", "sighting", "flight", "horde-1"]);
    expect(dz.waves).toBe(1);
  });

  it("requests spawns only on the horde, breach and checkpoint beats", () => {
    const dz = createDayZero();
    const spawns: Array<{ key: string; count: number; kind: string }> = [];
    for (let m = 0; m <= 1440; m += 1) {
      const t = tickDayZero(dz, m, 0, 0);
      if (t.beat) expect(t.spawn === null).toBe(t.beat.spawn === undefined);
      if (t.beat && t.spawn) spawns.push({ key: t.beat.key, count: t.spawn.count, kind: t.spawn.kind });
    }
    expect(spawns).toEqual([
      { key: "horde-1", count: 10, kind: "walker" },
      { key: "horde-2", count: 8, kind: "walker" },
      { key: "breach", count: 6, kind: "runner" },
      { key: "checkpoint", count: 6, kind: "walker" },
    ]);
    expect(dz.waves).toBe(4);
  });

  it("changes the objective as the morning turns", () => {
    const dz = createDayZero();
    const objectives = new Set<string>([dz.objective]);
    for (let m = 0; m <= 1440; m += 1) {
      const t = tickDayZero(dz, m, 0, 0);
      if (t.beat) objectives.add(t.objective);
    }
    expect(objectives.size).toBe(DAY_ZERO_BEATS.length);
    expect(dz.objective).toBe(DAY_ZERO_BEATS[DAY_ZERO_BEATS.length - 1]!.objective);
  });

  it("ends at 10:00 and stays ended", () => {
    const dz = createDayZero();
    let ended = false;
    for (let m = 0; m <= 600; m += 1) {
      const t = tickDayZero(dz, m, 0, 0);
      ended = t.ended;
    }
    expect(ended).toBe(true);
    const after = tickDayZero(dz, 601, 0, 0);
    expect(after.ended).toBe(true);
    expect(after.beat).toBeNull();
  });

  it("counts down to the roadblock closing and clamps at zero", () => {
    const dz = createDayZero();
    expect(dayZeroLeft(dz, 240)).toBe(360);
    expect(dayZeroLeft(dz, 240 + 60)).toBe(300);
    expect(dayZeroLeft(dz, 600)).toBe(0);
    expect(dayZeroLeft(dz, 601)).toBe(0);
    expect(dayZeroLeft(dz, 120)).toBe(480);
  });

  it("formats and normalises the clock", () => {
    expect(dayZeroClock(240)).toBe("04:00");
    expect(dayZeroClock(4 * 60 + 37)).toBe("04:37");
    expect(dayZeroClock(9 * 60 + 5)).toBe("09:05");
    expect(dayZeroClock(1440)).toBe("00:00");
    expect(dayZeroClock(-60)).toBe("23:00");
    expect(dayZeroClock(24 * 60 + 300)).toBe("05:00");
    expect(normalizeClock(-1)).toBe(1439);
    expect(normalizeClock(1441)).toBe(1);
  });

  it("is deterministic", () => {
    const run = (): string[] => {
      const dz = createDayZero();
      for (let m = 0; m <= 1440; m += 1) tickDayZero(dz, m, 0, 0);
      return dz.fired;
    };
    expect(run()).toEqual(run());
  });
});
