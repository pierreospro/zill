import { mulberry32 } from "../engine/rng";

export type ItemKind = "food" | "water" | "med" | "ammo" | "tool" | "material" | "rare" | "weapon";

export type ItemCategory =
  | "food"
  | "water"
  | "med"
  | "ammo"
  | "tool"
  | "material"
  | "rare"
  | "gun"
  | "melee"
  | "headwear"
  | "top"
  | "vest"
  | "backpack"
  | "pants"
  | "shoes"
  | "attachment";

export interface ItemDef {
  id: string;
  name: string;
  kind: ItemKind;
  category: ItemCategory;
  tier: number;
  size?: number;
  capacity?: number;
  armor?: number;
  warmth?: number;
  melee?: number;
  knifeSlot?: boolean;
}

const I = (
  id: string,
  name: string,
  kind: ItemKind,
  category: ItemCategory,
  tier: number,
  extra: Partial<ItemDef> = {},
): ItemDef => ({ id, name, kind, category, tier, ...extra });

export const ITEMS: Record<string, ItemDef> = {
  cannedBeans: I("cannedBeans", "Cassoulet", "food", "food", 1),
  cannedTuna: I("cannedTuna", "Sardines à l'huile", "food", "food", 1),
  cannedCorn: I("cannedCorn", "Maïs en conserve", "food", "food", 1),
  cannedPeaches: I("cannedPeaches", "Pêches au sirop", "food", "food", 1),
  driedMeat: I("driedMeat", "Saucisson sec", "food", "food", 1),
  energyBar: I("energyBar", "Barre de céréales", "food", "food", 1),
  proteinBar: I("proteinBar", "Barre protéinée", "food", "food", 2),
  berries: I("berries", "Mûres sauvages", "food", "food", 1),
  rawMeat: I("rawMeat", "Viande crue", "food", "food", 1),
  cookedMeat: I("cookedMeat", "Viande cuite", "food", "food", 1),
  apple: I("apple", "Pomme", "food", "food", 1),
  chocolate: I("chocolate", "Chocolat au lait", "food", "food", 2),
  cereal: I("cereal", "Chocapic", "food", "food", 1, { size: 2 }),
  riceBag: I("riceBag", "Riz Uncle Ben's", "food", "food", 1, { size: 2 }),
  jerky: I("jerky", "Bœuf séché", "food", "food", 2),
  freshVegetables: I("freshVegetables", "Légumes frais", "food", "food", 1),
  dogFood: I("dogFood", "Pedigree Pal", "food", "food", 1),
  militaryRation: I("militaryRation", "Ration de combat", "food", "food", 4),
  bread: I("bread", "Baguette", "food", "food", 1),
  eggs: I("eggs", "Boîte d'œufs", "food", "food", 1),
  fish: I("fish", "Poisson frais", "food", "food", 1),
  pumpkin: I("pumpkin", "Potiron", "food", "food", 1, { size: 2 }),
  mushrooms: I("mushrooms", "Champignons", "food", "food", 1),
  cheese: I("cheese", "Camembert", "food", "food", 2, { size: 2 }),

  waterBottle: I("waterBottle", "Bouteille d'eau", "water", "water", 1),
  soda: I("soda", "Orangina", "water", "water", 1),
  energyDrink: I("energyDrink", "Boisson énergétique", "water", "water", 2),
  juice: I("juice", "Jus d'orange", "water", "water", 1),
  milk: I("milk", "Lait demi-écrémé", "water", "water", 1),
  waterJug: I("waterJug", "Bidon d'eau", "water", "water", 2, { size: 2 }),

  bandage: I("bandage", "Pansements", "med", "med", 1),
  painkillers: I("painkillers", "Doliprane", "med", "med", 2),
  antibiotics: I("antibiotics", "Amoxicilline", "med", "med", 3),
  antiseptic: I("antiseptic", "Bétadine", "med", "med", 2),
  vitamins: I("vitamins", "Vitamines", "med", "med", 2),
  morphine: I("morphine", "Morphine", "med", "med", 3),
  adrenaline: I("adrenaline", "Adrénaline", "med", "med", 4),
  bloodBag: I("bloodBag", "Poche de sang", "med", "med", 4),
  medkit: I("medkit", "Trousse de soins", "med", "med", 3, { size: 2 }),
  surgicalKit: I("surgicalKit", "Kit chirurgical", "med", "med", 4, { size: 2 }),
  splint: I("splint", "Attelle", "med", "med", 2),
  tourniquet: I("tourniquet", "Garrot", "med", "med", 2),

  // Ammo rides for free: you carry rounds, not bricks.
  pistolAmmo: I("pistolAmmo", "Cartouches 9mm", "ammo", "ammo", 1, { size: 0 }),
  rifleAmmo: I("rifleAmmo", "Cartouches 5.56", "ammo", "ammo", 2, { size: 0 }),
  shells: I("shells", "Cartouches cal.12", "ammo", "ammo", 2, { size: 0 }),

  knife: I("knife", "Opinel knife", "tool", "melee", 1, { melee: 10, size: 2 }),
  machete: I("machete", "Machette", "tool", "melee", 2, { melee: 18, size: 2 }),
  hatchet: I("hatchet", "Hachette", "tool", "melee", 1, { melee: 16, size: 2 }),
  crowbar: I("crowbar", "Pied-de-biche", "tool", "melee", 1, { melee: 12, size: 2 }),
  bat: I("bat", "Batte de baseball", "tool", "melee", 1, { melee: 14, size: 2 }),
  pipe: I("pipe", "Tuyau en acier", "tool", "melee", 1, { melee: 8, size: 2 }),
  katana: I("katana", "Katana ancien", "tool", "melee", 4, { melee: 24, size: 2 }),
  sledgehammer: I("sledgehammer", "Masse de forgeron", "tool", "melee", 3, { melee: 28, size: 3 }),
  shovel: I("shovel", "Pelle", "tool", "melee", 1, { melee: 10, size: 3 }),
  axe: I("axe", "Hache de pompier", "tool", "melee", 2, { melee: 18, size: 3 }),

  flashlight: I("flashlight", "Lampe de poche", "tool", "tool", 1),
  lighter: I("lighter", "Briquet Bic", "tool", "tool", 1),
  matches: I("matches", "Allumettes", "tool", "tool", 1),
  canOpener: I("canOpener", "Ouvre-boîte", "tool", "tool", 1),
  ductTape: I("ductTape", "Scotch américain", "tool", "tool", 1),
  sewingKit: I("sewingKit", "Kit de couture", "tool", "tool", 2),
  watch: I("watch", "Montre ancienne", "rare", "rare", 1),
  compass: I("compass", "Boussole", "tool", "tool", 2),
  waterFilter: I("waterFilter", "Filtre à eau", "tool", "tool", 3),
  lockpick: I("lockpick", "Kit de crochetage", "tool", "tool", 3),
  multitool: I("multitool", "Couteau suisse", "tool", "tool", 2),
  carBattery: I("carBattery", "Batterie auto", "tool", "tool", 2, { size: 3 }),
  sparkPlug: I("sparkPlug", "Bougie d'allumage", "tool", "tool", 1),
  tire: I("tire", "Pneu de secours", "material", "material", 2, { size: 3 }),
  flare: I("flare", "Fusée éclairante", "tool", "tool", 2),

  scrap: I("scrap", "Ferraille", "material", "material", 1),
  cloth: I("cloth", "Chiffons", "material", "material", 1),
  wood: I("wood", "Planches", "material", "material", 1),
  wheat: I("wheat", "Gerbe de blé", "material", "material", 1),
  flour: I("flour", "Sac de farine", "material", "material", 1, { size: 2 }),
  herbs: I("herbs", "Herbes", "material", "material", 1),

  // Money is a physical object: you carry it or stack it in a crate.
  goldCoin: I("goldCoin", "Napoléon", "material", "material", 1, { size: 0 }),
  goldBar: I("goldBar", "Lingot d'or", "material", "material", 3, { size: 1 }),
  goldBrick: I("goldBrick", "Lingot de banque", "material", "material", 4, { size: 3 }),
  fuel: I("fuel", "Jerrican", "material", "material", 2),
  nails: I("nails", "Clous", "material", "material", 1),
  rope: I("rope", "Corde", "material", "material", 1),
  sandbag: I("sandbag", "Sac de sable", "material", "material", 1),
  electricalParts: I("electricalParts", "Pièces électriques", "material", "material", 2),
  seeds: I("seeds", "Sachet de graines", "material", "material", 1),
  candle: I("candle", "Bougie", "material", "material", 1),
  coffee: I("coffee", "Café moulu", "food", "food", 1),
  book: I("book", "Livre ancien", "rare", "rare", 1),

  radio: I("radio", "Poste de radio", "rare", "rare", 3),
  militaryRadio: I("militaryRadio", "Radio militaire", "rare", "rare", 4, { size: 2 }),
  keycard: I("keycard", "Badge d'accès", "rare", "rare", 4),
  goldChain: I("goldChain", "Chaîne en or", "rare", "rare", 3),
  gemstone: I("gemstone", "Pierre précieuse", "rare", "rare", 4),
  dogTags: I("dogTags", "Plaque d'identité", "rare", "rare", 2),
  medal: I("medal", "Médaille militaire", "rare", "rare", 3),

  pistol: I("pistol", "Pistolet Ruby", "weapon", "gun", 1, { size: 3 }),
  smg: I("smg", "MAT-49", "weapon", "gun", 3, { size: 3 }),
  rifle: I("rifle", "Carabine de chasse", "weapon", "gun", 2, { size: 3 }),
  carbine: I("carbine", "Carabine .22 LR", "weapon", "gun", 3, { size: 3 }),
  shotgun: I("shotgun", "Fusil à double canon", "weapon", "gun", 2, { size: 3 }),

  scope: I("scope", "Lunette", "tool", "attachment", 2),
  suppressor: I("suppressor", "Silencieux", "tool", "attachment", 3),
  extMag: I("extMag", "Chargeur étendu", "tool", "attachment", 2),

  cap: I("cap", "Casquette", "material", "headwear", 1, { armor: 0.02, warmth: 0.05 }),
  beanie: I("beanie", "Bonnet en laine", "material", "headwear", 1, { warmth: 0.12 }),
  hardHat: I("hardHat", "Casque de chantier", "material", "headwear", 1, { armor: 0.08 }),
  motorcycleHelmet: I("motorcycleHelmet", "Casque de moto", "material", "headwear", 2, { armor: 0.16, warmth: 0.05 }),
  militaryHelmet: I("militaryHelmet", "Casque militaire", "material", "headwear", 3, { armor: 0.26, warmth: 0.05 }),
  ballisticHelmet: I("ballisticHelmet", "Casque balistique", "material", "headwear", 4, { armor: 0.36 }),

  tshirt: I("tshirt", "T-shirt", "material", "top", 1, { capacity: 2, warmth: 0.04 }),
  shirt: I("shirt", "Chemise à carreaux", "material", "top", 1, { capacity: 3, warmth: 0.08 }),
  hoodie: I("hoodie", "Sweat à capuche", "material", "top", 2, { capacity: 4, warmth: 0.14 }),
  workJacket: I("workJacket", "Veste de travail", "material", "top", 2, { capacity: 4, warmth: 0.16 }),
  raincoat: I("raincoat", "Ciré", "material", "top", 2, { capacity: 4, warmth: 0.2 }),
  militaryJacket: I("militaryJacket", "Veste militaire", "material", "top", 3, { capacity: 6, warmth: 0.26, armor: 0.05 }),
  winterCoat: I("winterCoat", "Manteau d'hiver", "material", "top", 2, { capacity: 5, warmth: 0.42 }),

  chestRig: I("chestRig", "Gilet tactique", "material", "vest", 1, { capacity: 3 }),
  huntingVest: I("huntingVest", "Gilet de chasse", "material", "vest", 2, { capacity: 4, warmth: 0.08 }),
  policeVest: I("policeVest", "Gilet gendarmerie", "material", "vest", 3, { capacity: 5, armor: 0.16 }),
  plateCarrier: I("plateCarrier", "Gilet pare-balles", "material", "vest", 4, { capacity: 6, armor: 0.32 }),
  assaultVest: I("assaultVest", "Gilet d'assaut", "material", "vest", 3, { capacity: 8, armor: 0.2 }),

  schoolBag: I("schoolBag", "Cartable", "material", "backpack", 1, { capacity: 6 }),
  canvasBag: I("canvasBag", "Sac en toile", "material", "backpack", 1, { capacity: 8 }),
  hikingPack: I("hikingPack", "Sac de randonnée", "material", "backpack", 2, { capacity: 12 }),
  militaryPack: I("militaryPack", "Sac militaire", "material", "backpack", 3, { capacity: 16 }),
  framePack: I("framePack", "Sac d'expédition", "material", "backpack", 4, { capacity: 20 }),

  shorts: I("shorts", "Short", "material", "pants", 1, { capacity: 1 }),
  jeans: I("jeans", "Jean", "material", "pants", 1, { capacity: 3 }),
  cargoPants: I("cargoPants", "Pantalon cargo", "material", "pants", 2, { capacity: 5 }),
  militaryPants: I("militaryPants", "Pantalon militaire", "material", "pants", 3, { capacity: 6, armor: 0.04 }),
  snowPants: I("snowPants", "Pantalon de neige", "material", "pants", 2, { capacity: 5, warmth: 0.22 }),

  sneakers: I("sneakers", "Baskets", "material", "shoes", 1, { knifeSlot: true }),
  boots: I("boots", "Bottes de travail", "material", "shoes", 1, { knifeSlot: true }),
  hikingBoots: I("hikingBoots", "Chaussures de marche", "material", "shoes", 2, { knifeSlot: true, warmth: 0.1 }),
  militaryBoots: I("militaryBoots", "Rangers", "material", "shoes", 3, { knifeSlot: true, warmth: 0.12 }),
};

export type ContainerKind = "crate" | "barrel" | "car" | "backpack" | "locker" | "shelf" | "fridge" | "safe";

export const CONTAINER_NAME: Record<ContainerKind, string> = {
  crate: "Caisse",
  barrel: "Fût",
  car: "Épave de voiture",
  backpack: "Sac à dos",
  locker: "Casier",
  shelf: "Étagère",
  fridge: "Frigo",
  safe: "Coffre",
};

export interface LootStack {
  id: string;
  n: number;
}

export type LootType =
  | "generic"
  | "house"
  | "food"
  | "medical"
  | "pharmacy"
  | "hospital"
  | "police"
  | "military"
  | "garage"
  | "hardware"
  | "warehouse"
  | "clothes"
  | "hunting"
  | "farm"
  | "school"
  | "church"
  | "cafe";

interface Roll {
  id: string;
  w: number;
  min: number;
  max: number;
  tier?: number;
}

const R = (id: string, w: number, min: number, max: number, tier = 1): Roll => ({ id, w, min, max, tier });

const TABLES: Record<ContainerKind, Roll[]> = {
  crate: [
    R("cannedBeans", 3, 1, 2),
    R("waterBottle", 3, 1, 2),
    R("bandage", 2, 1, 2),
    R("pistolAmmo", 2, 4, 12),
    R("scrap", 2, 1, 3),
    R("cloth", 2, 1, 3),
    R("energyBar", 1, 1, 2),
    R("berries", 1, 1, 3),
    R("pistol", 1, 1, 1),
    R("shotgun", 1, 1, 1, 2),
  ],
  barrel: [
    R("waterBottle", 3, 1, 3),
    R("fuel", 2, 1, 2),
    R("cannedBeans", 2, 1, 2),
    R("soda", 2, 1, 2),
    R("scrap", 1, 1, 2),
  ],
  car: [
    R("fuel", 3, 1, 3),
    R("scrap", 3, 1, 4),
    R("cloth", 2, 1, 3),
    R("flashlight", 1, 1, 1),
    R("rifleAmmo", 1, 3, 8, 2),
    R("lighter", 1, 1, 1),
    R("shotgun", 1, 1, 1, 2),
    R("scope", 1, 1, 1, 2),
    R("tire", 1, 1, 1, 2),
    R("sparkPlug", 1, 1, 1),
  ],
  backpack: [
    R("energyBar", 3, 1, 2),
    R("berries", 2, 1, 3),
    R("waterBottle", 2, 1, 2),
    R("bandage", 2, 1, 1),
    R("pistolAmmo", 2, 4, 10),
    R("knife", 1, 1, 1),
    R("radio", 1, 1, 1, 3),
    R("suppressor", 1, 1, 1, 3),
    R("extMag", 1, 1, 1, 2),
    R("compass", 1, 1, 1, 2),
  ],
  locker: [
    R("bandage", 3, 1, 2),
    R("antibiotics", 2, 1, 1, 2),
    R("rawMeat", 1, 1, 1),
    R("painkillers", 2, 1, 2),
    R("pistolAmmo", 2, 6, 14),
    R("shells", 1, 2, 6, 2),
    R("keycard", 1, 1, 1, 4),
    R("pistol", 2, 1, 1),
    R("rifle", 1, 1, 1, 2),
    R("smg", 1, 1, 1, 3),
    R("carbine", 1, 1, 1, 3),
    R("scope", 1, 1, 1, 2),
    R("militaryBoots", 1, 1, 1, 3),
  ],
  shelf: [
    R("cannedBeans", 3, 1, 3),
    R("cannedTuna", 3, 1, 2),
    R("cereal", 2, 1, 2),
    R("waterBottle", 3, 1, 2),
    R("soda", 2, 1, 2),
    R("juice", 2, 1, 2),
    R("chocolate", 1, 1, 2),
    R("canOpener", 1, 1, 1),
    R("book", 1, 1, 1),
  ],
  fridge: [
    R("milk", 3, 1, 2),
    R("juice", 2, 1, 2),
    R("freshVegetables", 3, 1, 2),
    R("energyDrink", 1, 1, 2, 2),
    R("cannedTuna", 1, 1, 2),
    R("waterBottle", 2, 1, 2),
  ],
  safe: [
    R("keycard", 2, 1, 1, 3),
    R("goldChain", 2, 1, 1, 2),
    R("gemstone", 1, 1, 1, 4),
    R("pistol", 2, 1, 1),
    R("pistolAmmo", 2, 8, 16),
    R("radio", 1, 1, 1, 3),
    R("militaryRadio", 1, 1, 1, 4),
    R("money", 0, 0, 0),
  ],
};

const TYPE_TABLES: Record<LootType, Roll[]> = {
  generic: [
    R("cannedBeans", 3, 1, 2),
    R("waterBottle", 3, 1, 2),
    R("bandage", 2, 1, 2),
    R("pistolAmmo", 2, 4, 10),
    R("scrap", 2, 1, 3),
    R("cloth", 2, 1, 3),
    R("energyBar", 1, 1, 2),
  ],
  house: [
    R("cannedBeans", 3, 1, 2),
    R("cannedTuna", 2, 1, 2),
    R("waterBottle", 3, 1, 2),
    R("soda", 2, 1, 2),
    R("bandage", 2, 1, 2),
    R("cloth", 3, 1, 3),
    R("tshirt", 2, 1, 1),
    R("shirt", 2, 1, 1),
    R("jeans", 2, 1, 1),
    R("canOpener", 1, 1, 1),
    R("lighter", 1, 1, 1),
    R("book", 1, 1, 1),
    R("painkillers", 1, 1, 1, 2),
    R("radio", 1, 1, 1, 3),
  ],
  food: [
    R("cannedBeans", 3, 1, 3),
    R("cannedTuna", 3, 1, 2),
    R("cannedCorn", 3, 1, 2),
    R("cannedPeaches", 3, 1, 2),
    R("cereal", 3, 1, 2),
    R("riceBag", 2, 1, 1),
    R("waterBottle", 3, 1, 2),
    R("juice", 2, 1, 2),
    R("milk", 2, 1, 2),
    R("chocolate", 2, 1, 2),
    R("jerky", 2, 1, 2),
    R("canOpener", 1, 1, 1),
    R("militaryRation", 1, 1, 1, 4),
  ],
  medical: [
    R("bandage", 4, 1, 3),
    R("tourniquet", 2, 1, 1, 2),
    R("painkillers", 3, 1, 2),
    R("antiseptic", 2, 1, 2, 2),
    R("antibiotics", 2, 1, 1, 2),
    R("splint", 1, 1, 2, 2),
    R("vitamins", 2, 1, 2, 2),
    R("medkit", 1, 1, 1, 3),
  ],
  pharmacy: [
    R("bandage", 4, 2, 3),
    R("tourniquet", 2, 1, 1, 2),
    R("painkillers", 4, 1, 3),
    R("antibiotics", 3, 1, 2, 2),
    R("antiseptic", 3, 1, 2, 2),
    R("vitamins", 3, 1, 2, 2),
    R("splint", 2, 1, 2, 2),
    R("medkit", 2, 1, 1, 3),
    R("morphine", 1, 1, 1, 3),
  ],
  hospital: [
    R("bandage", 4, 2, 4),
    R("tourniquet", 2, 1, 2, 2),
    R("medkit", 3, 1, 2, 2),
    R("painkillers", 3, 1, 2),
    R("antibiotics", 3, 1, 2, 2),
    R("bloodBag", 2, 1, 1, 3),
    R("morphine", 2, 1, 2, 3),
    R("adrenaline", 2, 1, 2, 4),
    R("surgicalKit", 1, 1, 1, 4),
    R("vitamins", 2, 1, 2, 2),
  ],
  police: [
    R("pistol", 2, 1, 1),
    R("smg", 1, 1, 1, 3),
    R("pistolAmmo", 4, 8, 16),
    R("policeVest", 2, 1, 1, 2),
    R("motorcycleHelmet", 2, 1, 1, 2),
    R("flashlight", 2, 1, 1),
    R("radio", 2, 1, 1, 2),
    R("bandage", 2, 1, 2),
    R("baton", 0, 0, 0),
  ],
  military: [
    R("rifle", 3, 1, 1, 2),
    R("carbine", 2, 1, 1, 3),
    R("smg", 2, 1, 1, 3),
    R("shotgun", 2, 1, 1),
    R("rifleAmmo", 4, 8, 20),
    R("shells", 3, 4, 10),
    R("plateCarrier", 2, 1, 1, 3),
    R("militaryHelmet", 2, 1, 1, 3),
    R("militaryPants", 2, 1, 1, 2),
    R("militaryJacket", 2, 1, 1, 2),
    R("militaryBoots", 2, 1, 1, 2),
    R("militaryRation", 3, 1, 2, 2),
    R("militaryRadio", 1, 1, 1, 4),
    R("suppressor", 1, 1, 1, 3),
  ],
  garage: [
    R("scrap", 4, 2, 4),
    R("fuel", 3, 1, 2),
    R("carBattery", 2, 1, 1),
    R("sparkPlug", 3, 1, 2),
    R("tire", 2, 1, 1),
    R("ductTape", 3, 1, 2),
    R("multitool", 2, 1, 1, 2),
    R("crowbar", 2, 1, 1),
    R("flashlight", 1, 1, 1),
  ],
  hardware: [
    R("scrap", 4, 2, 4),
    R("nails", 4, 2, 5),
    R("ductTape", 3, 1, 2),
    R("rope", 3, 1, 2),
    R("sandbag", 3, 1, 3),
    R("hatchet", 2, 1, 1),
    R("axe", 2, 1, 1),
    R("sledgehammer", 1, 1, 1, 2),
    R("shovel", 2, 1, 1),
    R("electricalParts", 2, 1, 2, 2),
  ],
  warehouse: [
    R("scrap", 4, 2, 5),
    R("cloth", 3, 2, 4),
    R("electricalParts", 3, 1, 2),
    R("sandbag", 3, 2, 4),
    R("rope", 2, 1, 2),
    R("tire", 1, 1, 1),
    R("crate", 0, 0, 0),
    R("book", 1, 1, 1),
  ],
  clothes: [
    R("tshirt", 4, 1, 2),
    R("shirt", 3, 1, 2),
    R("hoodie", 3, 1, 1, 2),
    R("workJacket", 2, 1, 1, 2),
    R("raincoat", 2, 1, 1, 2),
    R("winterCoat", 2, 1, 1, 2),
    R("jeans", 3, 1, 2),
    R("cargoPants", 2, 1, 1, 2),
    R("sneakers", 2, 1, 1),
    R("boots", 2, 1, 1),
    R("hikingBoots", 2, 1, 1, 2),
    R("cap", 2, 1, 1),
    R("beanie", 2, 1, 1),
    R("schoolBag", 3, 1, 1),
    R("canvasBag", 3, 1, 1),
    R("hikingPack", 3, 1, 1, 2),
    R("chestRig", 2, 1, 1),
    R("huntingVest", 2, 1, 1, 2),
    R("militaryJacket", 1, 1, 1, 3),
    R("militaryPants", 1, 1, 1, 3),
    R("militaryBoots", 1, 1, 1, 3),
  ],
  hunting: [
    R("rifle", 3, 1, 1),
    R("carbine", 2, 1, 1, 2),
    R("shells", 3, 3, 8),
    R("rifleAmmo", 2, 4, 10),
    R("knife", 3, 1, 1),
    R("hatchet", 2, 1, 1),
    R("driedMeat", 3, 1, 2),
    R("jerky", 2, 1, 2),
    R("compass", 2, 1, 1, 2),
    R("beanie", 2, 1, 1),
    R("huntingVest", 2, 1, 1, 2),
    R("scope", 2, 1, 1, 2),
    R("dogFood", 2, 1, 2),
  ],
  farm: [
    R("freshVegetables", 4, 1, 3),
    R("seeds", 4, 1, 3),
    R("cannedCorn", 2, 1, 2),
    R("waterBottle", 2, 1, 2),
    R("shotgun", 2, 1, 1),
    R("shells", 2, 2, 6),
    R("cloth", 3, 1, 3),
    R("rope", 2, 1, 2),
    R("boots", 2, 1, 1),
    R("workJacket", 2, 1, 1),
  ],
  school: [
    R("schoolBag", 3, 1, 1),
    R("canvasBag", 2, 1, 1),
    R("book", 3, 1, 2),
    R("bandage", 2, 1, 2),
    R("waterBottle", 2, 1, 2),
    R("energyBar", 2, 1, 2),
    R("tshirt", 2, 1, 1),
    R("snack", 0, 0, 0),
  ],
  church: [
    R("bandage", 3, 1, 2),
    R("cloth", 3, 1, 3),
    R("candle", 3, 1, 2),
    R("book", 2, 1, 2),
    R("medal", 1, 1, 1, 3),
    R("waterBottle", 2, 1, 2),
  ],
  cafe: [
    R("coffee", 4, 1, 2),
    R("chocolate", 3, 1, 2),
    R("juice", 3, 1, 2),
    R("milk", 2, 1, 2),
    R("cannedPeaches", 2, 1, 2),
    R("cereal", 2, 1, 2),
    R("mug", 0, 0, 0),
  ],
};

const EMPTY_FALLBACK: Roll[] = [R("scrap", 1, 1, 2), R("cloth", 1, 1, 2), R("cannedBeans", 1, 1, 1)];

function tableFor(kind: ContainerKind, lootType?: LootType): Roll[] {
  if (lootType && TYPE_TABLES[lootType]) return TYPE_TABLES[lootType];
  return TABLES[kind] ?? EMPTY_FALLBACK;
}

function pickRoll(table: Roll[], rng: () => number, tier: number): Roll | undefined {
  let total = 0;
  for (const r of table) {
    if ((r.tier ?? 1) > tier) continue;
    total += r.w;
  }
  if (total <= 0) {
    for (const r of table) if ((r.tier ?? 1) <= tier) return r;
    return table[0];
  }
  let t = rng() * total;
  for (const r of table) {
    if ((r.tier ?? 1) > tier) continue;
    t -= r.w;
    if (t <= 0) return r;
  }
  return table[table.length - 1];
}

export function rollTypedLoot(
  seed: number,
  id: number,
  kind: ContainerKind,
  lootType?: LootType,
  tier = 1,
): LootStack[] {
  const rng = mulberry32((seed ^ Math.imul(id + 1, 2654435761)) >>> 0);
  const table = tableFor(kind, lootType);
  const count = 1 + Math.floor(rng() * 3);
  const out: LootStack[] = [];
  for (let i = 0; i < count; i++) {
    const roll = pickRoll(table, rng, tier);
    if (!roll || roll.w <= 0 || roll.max <= 0) continue;
    const n = roll.min + Math.floor(rng() * (roll.max - roll.min + 1));
    if (n <= 0) continue;
    const existing = out.find((x) => x.id === roll.id);
    if (existing) existing.n += n;
    else out.push({ id: roll.id, n });
  }
  if (out.length === 0) {
    const fallback = table.filter((r) => (r.tier ?? 1) <= tier && r.max > 0)[0] ?? EMPTY_FALLBACK[0]!;
    out.push({ id: fallback.id, n: Math.max(1, fallback.min) });
  }
  return out;
}

export function rollLoot(
  seed: number,
  id: number,
  kind: ContainerKind,
  lootType?: LootType,
  tier = 1,
): LootStack[] {
  return rollTypedLoot(seed, id, kind, lootType, tier);
}

export function itemName(id: string): string {
  return (ITEMS[id] as ItemDef | undefined)?.name ?? id;
}

export function itemDef(id: string): ItemDef | undefined {
  return ITEMS[id];
}

export function itemCategory(id: string): ItemCategory {
  return ITEMS[id]?.category ?? "material";
}

export function itemTier(id: string): number {
  return ITEMS[id]?.tier ?? 1;
}

export const DEFAULT_SIZE: Record<ItemCategory, number> = {
  food: 0.4,
  water: 0.4,
  med: 0.3,
  ammo: 0.1,
  tool: 1,
  material: 0.4,
  rare: 1,
  gun: 3,
  melee: 2,
  headwear: 1,
  top: 1,
  vest: 1,
  backpack: 1,
  pants: 1,
  shoes: 1,
  attachment: 1,
};

export function itemSize(id: string): number {
  const def = ITEMS[id];
  if (!def) return 1;
  return def.size ?? DEFAULT_SIZE[def.category] ?? 1;
}

export const CATEGORY_LABEL: Record<ItemCategory, string> = {
  food: "Nourriture",
  water: "Boisson",
  med: "Médical",
  ammo: "Munitions",
  tool: "Outils",
  material: "Matériaux",
  rare: "Valeurs",
  gun: "Armes à feu",
  melee: "Armes blanches",
  headwear: "Couvre-chefs",
  top: "Hauts",
  vest: "Gilets",
  backpack: "Sacs",
  pants: "Pantalons",
  shoes: "Chaussures",
  attachment: "Accessoires",
};

export function isWearable(id: string): boolean {
  const c = ITEMS[id]?.category;
  return c === "headwear" || c === "top" || c === "vest" || c === "backpack" || c === "pants" || c === "shoes";
}

export function isMeleeItem(id: string): boolean {
  return ITEMS[id]?.category === "melee";
}
