import { z } from "zod";
import models from "../config/vmp-models.json";

// Adapted from Seguro Obligatorio Patinete, 2026-12-28 (CC BY 4.0).
// https://seguroobligatoriopatinete.com/datos-abiertos/ — certified personal
// vehicles only. The public page credits the source and lists the changes.
export const plateModels = models;
export { PLATE_ID } from "./checkout-types";
export const PLATE_BASE_CENTS = 3500;
export const plateKits = {
  plate: { label: "Solo placa", cents: 0 },
  drill: { label: "Broca", cents: 400 },
  rivets: { label: "Remaches", cents: 400 },
  kit: { label: "Broca y remaches", cents: 600 },
  machined: { label: "Broca, remaches y mecanizado de taladros", cents: 800 },
} as const;
export type PlateKit = keyof typeof plateKits;
export const kitKeys = Object.keys(plateKits) as PlateKit[];
export const plateTotal = (kit: PlateKit) => PLATE_BASE_CENTS + plateKits[kit].cents;

export function peninsularPostcode(value: string) {
  if (!/^\d{5}$/.test(value)) return false;
  const prefix = Number(value.slice(0, 2));
  return prefix >= 1 && prefix <= 50 && ![7, 35, 38].includes(prefix);
}

const byCertificate = new Map(plateModels.flatMap(model =>
  model.certificates.map(code => [code, model] as const)
));

export const engravingSchema = z.object({
  certificate: z.string().regex(/^[A-Z]\d{4}$/),
  version: z.string().trim().max(80),
  serial: z.string().trim().min(1).max(30).regex(/^[A-Za-z0-9][A-Za-z0-9 ._/-]*$/),
  year: z.number().int().min(2000).refine(year => year <= new Date().getFullYear()),
  kit: z.enum(["plate", "drill", "rivets", "kit", "machined"]),
  confirmed: z.literal(true),
}).strict();

export const plateInputSchema = engravingSchema.refine(({ certificate, version }) => {
  const match = byCertificate.get(certificate);
  return match && (match.versions.length ? match.versions.includes(version) : version === "");
}, "El certificado o la versión no coinciden con el modelo.");

export type PlateInput = z.infer<typeof plateInputSchema>;
export type PlateDetails = PlateInput & { brand: string; model: string; kitLabel: string };

export function resolvePlate(input: PlateInput): PlateDetails {
  const plate = plateInputSchema.parse(input);
  const model = byCertificate.get(plate.certificate)!;
  // Never accept free-form product names, prices or certificates for engraving.
  return { ...plate, brand: model.brand, model: model.model, kitLabel: plateKits[plate.kit].label };
}
