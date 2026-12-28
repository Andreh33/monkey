export const CHILDREN_SLUG = "infantil";

export const childrenDescription = {
  es: "Explora los modelos infantiles por tipo de vehículo. Consulta la edad recomendada y el peso máximo de cada modelo antes de elegir.",
  fr: "Explorez les modèles pour enfants par type de véhicule. Vérifiez l’âge recommandé et le poids maximal de chaque modèle.",
  it: "Scopri i modelli per bambini per tipo di veicolo. Verifica l’età consigliata e il peso massimo di ogni modello.",
  pt: "Explora os modelos infantis por tipo de veículo. Verifica a idade recomendada e o peso máximo de cada modelo.",
};

const groups = {
  drift: "Drift",
  bicis: "Bicis",
  hoverboard: "Hoverboard",
  patinetes: "Patinetes",
  coches: "Coches",
  motos: "Motos",
  quads: "Quads",
  buggies: "Buggies",
};

type Group = keyof typeof groups;
const vehicleGroups = new Map<string, Group>([
  ["drift", "drift"],
  ["bicicleta", "bicis"],
  ["hoverboard", "hoverboard"],
  ["patinete", "patinetes"],
  ["coches-electricos-infantiles", "coches"],
  ["minimotos", "motos"],
  ["pit-bikes", "motos"],
  ["quads", "quads"],
  ["buggies", "buggies"],
]);
export const childrenSources = Array.from(vehicleGroups.keys());

type Candidate = {
  category: string;
  slug: string;
  name: string;
  shortDesc: string;
  description: string;
};

// Restrict matching to complete vehicles. Wheel size, power or “mini” alone
// cannot distinguish a child's model from a compact adult vehicle.
const youthBikes = [
  /\brfn evo racing 18\b.*\b500w\b|\b500w\b.*\brfn evo racing 18\b/i,
  /\b750w 20["”] rfn evo racing\b/i,
  /\brfn zip pro (20|24)\b/i,
  /\bshark 20["”] (500|750)w imr\b/i,
  /\beos-16 550w\b|\beos pro r20 1200w\b/i,
];

export function childrenGroup(product: Candidate): Group | undefined {
  const group = vehicleGroups.get(product.category);
  if (!group || group === "coches") return group;
  const title = product.name + " " + product.shortDesc;
  if (/\b(?:adultos?|mayores de 18)\b/i.test(product.name)) return;
  if (group === "bicis" && youthBikes.some(model => model.test(product.name))) return group;
  if (group === "drift" || group === "hoverboard") return group;
  if (product.category === "minimotos" && product.slug === "mini-scooter-electrico-300w-rexo-36v-litio") return "patinetes";
  // JS \b treats ñ as punctuation, so "pequeñas" (e.g. wheels) would match "peque".
  const child = /(?:^|[^\p{L}\d])(?:infantil(?:es)?|niñ[oa]s?|kids?|junior|peques?|pequeños pilotos|los pequeños exploradores)(?![\p{L}\d])/iu;
  if (child.test(title) || child.test(product.description)) return group;
}

// Only the grouped IDs enter the navigation cache, never full product copy.
export function childrenCollection(products: (Candidate & { id: string })[]) {
  const ids = new Map<Group, string[]>();
  for (const product of products) {
    const group = childrenGroup(product);
    if (!group) continue;
    if (!ids.has(group)) ids.set(group, []);
    ids.get(group)!.push(product.id);
  }
  const subcategories = (Object.keys(groups) as Group[])
    .filter(slug => ids.has(slug))
    .map((slug, order) => ({ id: CHILDREN_SLUG + "-" + slug, slug, name: groups[slug], order }));
  return {
    category: { id: CHILDREN_SLUG, slug: CHILDREN_SLUG, name: "Infantil", order: -1, subcategories },
    ids: Object.fromEntries(ids) as Record<string, string[]>,
  };
}
