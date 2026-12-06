/**
 * Day Zero — the 04:00 → 10:00 collapse of a town near Rouen, autumn 1998.
 *
 * Pure, deterministic, side-effect free. `sim.ts` calls `tickDayZero` once per
 * tick and executes the returned spawn request itself, so this module never
 * imports the sim at runtime and cannot create an import cycle.
 */

export type BeatKind = "wake" | "radio" | "sighting" | "flight" | "horde" | "breach" | "checkpoint" | "end";

export interface Beat {
  min: number;
  key: string;
  kind: BeatKind;
  title: string;
  line: string;
  objective: string;
  spawn?: { count: number; kind: "walker" | "runner" };
}

export const DAY_ZERO_START = 4 * 60;
export const DAY_ZERO_END = 10 * 60;

export const DAY_ZERO_BEATS: Beat[] = [
  {
    min: 4 * 60,
    key: "wake",
    kind: "wake",
    title: "04:00 — rue déserte",
    line: "Vous vous réveillez au bruit du chien des voisins. La rue est vide. La radio grésille dans la cuisine.",
    objective: "Prenez vos affaires. Sortez avant le jour.",
  },
  {
    min: 4 * 60 + 20,
    key: "radio",
    kind: "radio",
    title: "04:20 — France Inter",
    line: "« Des violences inexpliquées à Rouen. Les autorités demandent de rester chez soi. »",
    objective: "Trouvez une arme. Ne restez pas dans la rue.",
  },
  {
    min: 5 * 60 + 5,
    key: "sighting",
    kind: "sighting",
    title: "05:05 — au bout de la rue",
    line: "Une silhouette remonte la rue. Elle marche mal. Elle ne s'arrête pas quand vous l'appelez.",
    objective: "Évitez la rue. Fouillez les maisons.",
  },
  {
    min: 6 * 60 + 10,
    key: "flight",
    kind: "flight",
    title: "06:10 — le haut-parleur",
    line: "Un haut-parleur de gendarmerie : « Évacuation immédiate du secteur. » Des voitures démarrent en trombe.",
    objective: "Rejoignez le barrage de la gendarmerie avant sa fermeture.",
  },
  {
    min: 8 * 60,
    key: "horde-1",
    kind: "horde",
    title: "08:00 — la route d'Elbeuf",
    line: "Ils arrivent par la route. Une dizaine, au moins. Ils ne crient pas.",
    objective: "Tenez la maison jusqu'à l'ouverture d'un passage.",
    spawn: { count: 10, kind: "walker" },
  },
  {
    min: 8 * 60 + 40,
    key: "horde-2",
    kind: "horde",
    title: "08:40 — deuxième vague",
    line: "Le bruit les attire. Ils sont plus nombreux, et plus proches.",
    objective: "Barricadez. Ça ne s'arrêtera pas.",
    spawn: { count: 8, kind: "walker" },
  },
  {
    min: 9 * 60 + 20,
    key: "breach",
    kind: "breach",
    title: "09:20 — le CHU est tombé",
    line: "Le laboratoire du CHU a été forcé. Ce qui en sort court.",
    objective: "Courez. Le barrage ferme à 10 h.",
    spawn: { count: 6, kind: "runner" },
  },
  {
    min: 9 * 60 + 45,
    key: "checkpoint",
    kind: "checkpoint",
    title: "09:45 — la barrière",
    line: "La gendarmerie baisse la barrière. Les derniers véhicules forcent le passage.",
    objective: "Quinze minutes. Pas plus.",
    spawn: { count: 6, kind: "walker" },
  },
  {
    min: 10 * 60,
    key: "end",
    kind: "end",
    title: "10:00 — barrage fermé",
    line: "10 h. Le barrage est fermé. La ville est derrière vous, ou elle ne l'est pas.",
    objective: "Fin de la première matinée.",
  },
];

export interface DayZero {
  active: boolean;
  fired: string[];
  objective: string;
  waves: number;
}

export function createDayZero(): DayZero {
  return {
    active: true,
    fired: [],
    objective: DAY_ZERO_BEATS[0]!.objective,
    waves: 0,
  };
}

export interface DayZeroTick {
  beat: Beat | null;
  spawn: { count: number; kind: "walker" | "runner" } | null;
  objective: string;
  ended: boolean;
  clockMin: number;
}

export function normalizeClock(clockMin: number): number {
  if (!Number.isFinite(clockMin)) return 0;
  const m = clockMin % 1440;
  return m < 0 ? m + 1440 : m;
}

function isDone(dz: DayZero): boolean {
  return dz.fired.includes("end");
}

/**
 * Fires at most one beat per call — the earliest unfired beat whose time has
 * come — so a clock jump of several hours catches up one beat per tick
 * instead of skipping the middle of the morning.
 */
export function tickDayZero(dz: DayZero, clockMin: number, aliveZombies: number, kills: number): DayZeroTick {
  void aliveZombies;
  void kills;
  const now = normalizeClock(clockMin);
  const ended = isDone(dz);

  if (!dz.active || ended) {
    return { beat: null, spawn: null, objective: dz.objective, ended: true, clockMin: now };
  }

  let next: Beat | null = null;
  for (const b of DAY_ZERO_BEATS) {
    if (dz.fired.includes(b.key)) continue;
    if (b.min <= now) {
      next = b;
      break;
    }
  }

  if (!next) {
    return { beat: null, spawn: null, objective: dz.objective, ended: false, clockMin: now };
  }

  dz.fired.push(next.key);
  dz.objective = next.objective;
  if (next.spawn) dz.waves += 1;

  return {
    beat: next,
    spawn: next.spawn ?? null,
    objective: dz.objective,
    ended: next.kind === "end",
    clockMin: now,
  };
}

/** Game minutes left until the roadblock closes at 10:00. Never negative. */
export function dayZeroLeft(dz: DayZero, clockMin: number): number {
  void dz;
  const now = normalizeClock(clockMin);
  const left = DAY_ZERO_END - now;
  return Math.max(0, Math.round(left));
}

export function dayZeroClock(clockMin: number): string {
  const total = Math.floor(normalizeClock(clockMin));
  const h = Math.floor(total / 60);
  const m = total % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}
