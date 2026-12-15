/** Complete vehicles have priority in the default shop view. */
export const VEHICLE_CATEGORIES = [
  "patinete", "bicicleta", "drift", "pit-bikes", "quads", "minimotos", "buggies", "karts", "motos-circuito",
  "coches-electricos-infantiles", "motos-matriculables", "movilidad-reducida", "hoverboard",
] as const;

export const isVehicleCategory = (slug: string) =>
  (VEHICLE_CATEGORIES as readonly string[]).includes(slug);

type PricedProduct = { id: string; category: string; price: number };

// Keep curated selections intact and apply the same display order as the shop.
export function compareDisplayPrice(a: PricedProduct, b: PricedProduct) {
  const groupOrder = Number(isVehicleCategory(b.category)) - Number(isVehicleCategory(a.category));
  return groupOrder || a.price - b.price || a.id.localeCompare(b.id);
}
