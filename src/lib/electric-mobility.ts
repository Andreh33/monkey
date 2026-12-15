import type { Prisma } from "@prisma/client";

export const ELECTRIC_MOBILITY_SLUG = "movilidad-electrica";

// A shared storefront collection: products keep their original ID and category.
const electricCategories = [
  "patinete", "bicicleta", "drift", "movilidad-reducida", "hoverboard",
  "coches-electricos-infantiles",
];
const electricSubcategories = [
  { category: "motos-matriculables", subcategory: "scooters-electricos" },
  { category: "quads", subcategory: "mini-quads-electricos" },
  { category: "minimotos", subcategory: "minimotos-electricas" },
  { category: "pit-bikes", subcategory: "pit-bikes-electricas" },
  { category: "buggies", subcategory: "buggies-electricos" },
];
// Reviewed electric models in the mixed road-registered motorcycle category.
// Do not match "electric start": petrol vehicles can also have that feature.
const electricRoadMotorcycleIds = [
  "cmsacs7dl0000ghqm0objry42", "cmsa8wkty0000ky592ra24s3w",
  "cmr6lgv0500058b9tuutw8zmn", "cmr6kvv3a00008b9tz2l47ahy",
  "cmr6k5gf5000tkx5v1n7syk91",
];

export function electricMobilityWhere(): Prisma.ProductWhereInput {
  return { OR: [
    { category: { in: electricCategories } },
    ...electricSubcategories,
    { category: "motos-matriculables", id: { in: electricRoadMotorcycleIds } },
  ] };
}

export function isElectricMobilityProduct(product: {
  id: string; category: string; subcategory?: string | null;
}) {
  return electricCategories.includes(product.category)
    || electricSubcategories.some(rule => rule.category === product.category && rule.subcategory === product.subcategory)
    || (product.category === "motos-matriculables" && electricRoadMotorcycleIds.includes(product.id));
}

export const electricMobilityCategory = {
  id: "collection-electric-mobility", slug: ELECTRIC_MOBILITY_SLUG,
  name: "Movilidad eléctrica", order: -1, subcategories: [],
};

export const electricMobilityDescription = {
  es: "Vehículos eléctricos para ciudad y ocio: patinetes, bicicletas, triciclos, motos, quads y más.",
  fr: "Véhicules électriques pour la ville et les loisirs : trottinettes, vélos, tricycles, motos, quads et plus encore.",
  it: "Veicoli elettrici per la città e il tempo libero: monopattini, biciclette, tricicli, moto, quad e molto altro.",
  pt: "Veículos elétricos para a cidade e o lazer: trotinetes, bicicletas, triciclos, motos, quads e muito mais.",
};
