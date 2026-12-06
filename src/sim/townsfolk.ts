import type { World } from "./world";
import type { Shop } from "./shops";

export type Profession =
  | "farmer"
  | "shopkeeper"
  | "fisher"
  | "handyman"
  | "gunsmith"
  | "medic"
  | "apothecary"
  | "innkeeper"
  | "guard"
  | "elder";

export interface Folk {
  id: number;
  name: string;
  prof: Profession;
  town: string;
  home: { x: number; y: number };
  work: { x: number; y: number };
  shop: number;
  /** Set for the innkeeper: what a night's bed costs. */
  rent: number;
}

const FIRST: Record<Profession, string[]> = {
  farmer: ["Michel", "Thierry", "Didier", "Jean-Pierre"],
  shopkeeper: ["Sandrine", "Nathalie", "Christelle", "Sylvie"],
  fisher: ["Fabrice", "Patrick", "Hervé", "Christophe"],
  handyman: ["Karim", "Jean-Luc", "Monique"],
  gunsmith: ["Girard", "Mercier"],
  medic: ["Docteur Martin", "Sœur André"],
  apothecary: ["Valérie", "Fournier"],
  innkeeper: ["Séverine", "Muriel"],
  guard: ["Gendarme Petit", "Adjudant Lefèvre"],
  elder: ["Vieux Moreau"],
};

const PROF_LABEL: Record<Profession, string> = {
  farmer: "fermier",
  shopkeeper: "commerçant",
  fisher: "pêcheur",
  handyman: "bricoleur",
  gunsmith: "armurier",
  medic: "médecin",
  apothecary: "pharmacien",
  innkeeper: "aubergiste",
  guard: "gendarme",
  elder: "ancien",
};

const KEEPER_OF: Partial<Record<string, Profession>> = {
  general: "shopkeeper",
  farm: "farmer",
  fish: "fisher",
  pharmacy: "apothecary",
  hardware: "handyman",
  guns: "gunsmith",
  clinic: "medic",
};

export function professionLabel(p: Profession): string {
  return PROF_LABEL[p];
}

function hash(n: number, salt: number): number {
  let h = (n * 2654435761 + salt * 40503) | 0;
  h = (h ^ (h >>> 15)) * 2246822519 | 0;
  return ((h ^ (h >>> 13)) >>> 0) / 4294967296;
}

/**
 * Each shop has a keeper with a home. The town gets a fisher, a guard, an
 * innkeeper and an elder too, so a town reads as people living in it rather
 * than a row of vending machines.
 */
export function createFolk(w: World, shops: Shop[]): Folk[] {
  const folk: Folk[] = [];
  const towns = w.pois.filter((p) => p.kind === "town");
  towns.forEach((town) => {
    const near = w.buildings
      .filter((b) => Math.hypot(b.doorX - town.x, b.doorY - town.y) < 460)
      .sort((a, b) => a.id - b.id);
    const townShops = shops.filter((s) => s.town === town.name);
    const usedHomes = new Set<number>();

    const addFolk = (prof: Profession, work: { x: number; y: number }, shop = -1): void => {
      let homeIdx = -1;
      for (let i = near.length - 1; i >= 0; i--) {
        if (!usedHomes.has(i)) {
          usedHomes.add(i);
          homeIdx = i;
          break;
        }
      }
      const b = homeIdx >= 0 ? near[homeIdx] : undefined;
      const name = FIRST[prof][Math.floor(hash(folk.length + 1, 77) * FIRST[prof].length)]!;
      folk.push({
        id: folk.length,
        name,
        prof,
        town: town.name,
        home: b ? { x: b.doorX, y: b.doorY + 12 } : { x: town.x + 20, y: town.y + 20 },
        work,
        shop,
        rent: prof === "innkeeper" ? 22 : 0,
      });
    };

    for (const shop of townShops) {
      const prof = KEEPER_OF[shop.kind];
      if (!prof) continue;
      addFolk(prof, { x: shop.x + 10, y: shop.y }, shop.id);
    }
    addFolk("fisher", { x: town.x - 74, y: town.y + 52 });
    addFolk("innkeeper", { x: town.x + 26, y: town.y - 34 });
    addFolk("guard", { x: town.x - 6, y: town.y + 30 });
    addFolk("elder", { x: town.x + 12, y: town.y + 46 });
  });
  return folk;
}

export interface FolkPose {
  x: number;
  y: number;
  /** Where they are headed next, used for facing. */
  dx: number;
  dy: number;
  /** At home, i.e. not on the street. */
  inside: boolean;
  /** Standing at their work station. */
  working: boolean;
}

const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;

/**
 * A day in the life: breakfast at home, walk to work, work until evening,
 * walk back, sleep. Positions are derived from the clock, so nothing here
 * needs saving.
 */
function townCentre(w: World | undefined, name: string): { x: number; y: number } | null {
  if (!w) return null;
  const p = w.pois.find((q) => q.kind === "town" && q.name === name);
  return p ? { x: p.x, y: p.y } : null;
}

/**
 * People walk the street, not through walls: the route legs off the town
 * centre, which is always open ground, instead of cutting across rooftops.
 */
function walkPose(
  from: { x: number; y: number },
  to: { x: number; y: number },
  centre: { x: number } | null,
  t: number,
): { x: number; y: number; dx: number; dy: number } {
  const clamp = Math.max(0, Math.min(1, t));
  if (!centre) {
    return {
      x: lerp(from.x, to.x, clamp),
      y: lerp(from.y, to.y, clamp),
      dx: to.x - from.x,
      dy: to.y - from.y,
    };
  }
  const via = { x: centre.x, y: from.y + (to.y - from.y) * 0.5 };
  const d1 = Math.hypot(via.x - from.x, via.y - from.y);
  const d2 = Math.hypot(to.x - via.x, to.y - via.y);
  const split = d1 + d2 === 0 ? 0.5 : d1 / (d1 + d2);
  if (clamp <= split) {
    const k = split === 0 ? 1 : clamp / split;
    return {
      x: lerp(from.x, via.x, k),
      y: lerp(from.y, via.y, k),
      dx: via.x - from.x,
      dy: via.y - from.y,
    };
  }
  const k = split >= 1 ? 1 : (clamp - split) / (1 - split);
  return { x: lerp(via.x, to.x, k), y: lerp(via.y, to.y, k), dx: to.x - via.x, dy: to.y - via.y };
}

export function folkPose(f: Folk, clock: number, world?: World): FolkPose {
  const h = (clock / 60) % 24;
  const home = f.home;
  const work = f.work;
  if (h < 6.4) return { x: home.x, y: home.y, dx: 0, dy: -1, inside: true, working: false };
  if (h < 7.0) {
    const t = (h - 6.4) / 0.6;
    const p = walkPose(home, work, townCentre(world, f.town), t);
    return { ...p, inside: false, working: false };
  }
  if (h < 12.0) return { x: work.x, y: work.y, dx: 0, dy: 1, inside: false, working: true };
  if (h < 13.0) {
    // midday errand: a walk around the workplace, back by one.
    const ang = (h - 12) * Math.PI * 2;
    return {
      x: work.x + Math.cos(ang) * 14,
      y: work.y + Math.sin(ang) * 10,
      dx: Math.cos(ang),
      dy: Math.sin(ang),
      inside: false,
      working: false,
    };
  }
  if (h < 18.0) return { x: work.x, y: work.y, dx: 0, dy: 1, inside: false, working: true };
  if (h < 19.0) {
    const t = (h - 18) / 1;
    const p = walkPose(work, home, townCentre(world, f.town), t);
    return { ...p, inside: false, working: false };
  }
  return { x: home.x, y: home.y, dx: 0, dy: 1, inside: true, working: false };
}

export function folkNear(
  folk: Folk[],
  x: number,
  y: number,
  clock: number,
  radius = 34,
  world?: World,
): { folk: Folk; pose: FolkPose } | null {
  let best: { folk: Folk; pose: FolkPose } | null = null;
  let bestD = radius * radius;
  for (const f of folk) {
    const pose = folkPose(f, clock, world);
    const d = (pose.x - x) ** 2 + (pose.y - y) ** 2;
    if (d < bestD) {
      bestD = d;
      best = { folk: f, pose };
    }
  }
  return best;
}

export function friendKey(f: Folk): string {
  return `${f.town}:${f.name}`;
}

export function friendship(state: { friendship: Record<string, number> }, f: Folk): number {
  return state.friendship[friendKey(f)] ?? 0;
}

export function addFriendship(
  state: { friendship: Record<string, number> },
  f: Folk,
  amount: number,
): number {
  const k = friendKey(f);
  const next = Math.max(-50, Math.min(100, (state.friendship[k] ?? 0) + amount));
  state.friendship[k] = next;
  return next;
}

export function friendTitle(v: number): string {
  if (v >= 80) return "ami proche";
  if (v >= 50) return "ami";
  if (v >= 20) return "connaissance";
  if (v > 0) return "villageois qui connaît ton nom";
  return "inconnu";
}

const CHATTER: Record<Profession, string[]> = {
  farmer: [
    "La terre est bonne cette année. Si la pluie tient, j'ai du blé pour des semaines.",
    "Je rentre une cinquantaine de gerbes par jour. Achète tout et tu attends demain.",
    "Ma femme tient le stand. Moi, je suis aux champs avant le soleil.",
  ],
  shopkeeper: [
    "Les rayons se vident. Tout vient de quelqu'un du bourg.",
    "Si tu en veux plus que j'en ai, trouve-moi des fournisseurs. Ou une meilleure saison.",
    "Espèces seulement. Des billets, pas des promesses.",
  ],
  fisher: [
    "L'eau est froide, mais les filets sont pleins.",
    "Reviens en hiver, le poisson te coûtera le double.",
    "C'est la Seine qui nous nourrit. Ne la salis pas.",
  ],
  handyman: [
    "Je te vends des clous, mais je ne viens pas tenir le marteau.",
    "Planches, ferraille, scotch. Avec de la patience, ça fait une maison.",
  ],
  gunsmith: [
    "Les cartouches se paient à l'unité. Ça a toujours été comme ça.",
    "Tu veux la carabine ? Tu la paies aussi.",
  ],
  medic: [
    "Les pansements ne coûtent rien. N'attends pas d'en avoir besoin.",
    "Je recouds ce que je peux. Le reste, c'est la chance.",
  ],
  apothecary: ["Les antibiotiques valent plus que de l'or, et je les vends à ce prix."],
  innkeeper: [
    "Une chambre, c'est vingt-deux francs. Mes amis dorment gratis.",
    "Pas de grabuge sous mon toit. Compris ?",
  ],
  guard: ["Le bourg est calme. Qu'il le reste.", "Les morts n'entrent pas ici. Toi, j'hésite encore."],
  elder: ["Ce bourg comptait quatre cents âmes. Compte les toits, maintenant.", "Achète de la terre, gamin. La terre ne pourrit pas."],
};

export function chatter(f: Folk, clock: number): string {
  const lines = CHATTER[f.prof];
  return lines[Math.floor(hash(f.id + Math.floor(clock / 120), 19) * lines.length)] ?? "...";
}
