import assert from "node:assert/strict";
import test from "node:test";
import { buildCheckoutQuote, checkoutCreateSchema, checkoutQuoteSchema } from "../src/lib/checkout";
import { plateModels, plateInputSchema, PLATE_ID, type PlateInput, kitKeys } from "../src/lib/vmp-plates";

const plate: PlateInput = { certificate: "B1069", version: "01", serial: "SN-123", year: 2025, kit: "plate", confirmed: true };
const line = { productId: PLATE_ID, quantity: 1, plate };

test("model certificates resolve unambiguously, including multi-version entries", () => {
  const certificates = new Set<string>();
  for (const model of plateModels) for (const certificate of model.certificates) {
    assert.ok(!certificates.has(certificate));
    certificates.add(certificate);
    for (const version of model.versions.length ? model.versions : [""]) {
      assert.ok(plateInputSchema.safeParse({ ...plate, certificate, version }).success);
    }
  }
  assert.ok(certificates.size >= 396);
  for (const update of [{ certificate: "A0000" }, { version: "" }, { version: "03" }, { serial: "  " }, { year: 3999 }, { confirmed: false }, { kit: "discount" }, { price: 1 }]) {
    assert.equal(plateInputSchema.safeParse({ ...plate, ...update }).success, false);
  }
});

test("plate totals, territories and standalone purchases are enforced on the server", () => {
  assert.deepEqual(kitKeys.map(kit => buildCheckoutQuote([{ ...line, plate: { ...plate, kit } }], [], "ES", "43005").totalCents), [3500,3900,3900,4100,4300]);
  for (const postal of ["07000", "35001", "38001", "51000", "52000", "00999", "123", "99999"]) {
    assert.throws(() => buildCheckoutQuote([line], [], "ES", postal));
  }
  assert.throws(() => buildCheckoutQuote([line], [], "FR", "75001"));
  assert.throws(() => buildCheckoutQuote([line, { productId: "p1", quantity: 1 }], [], "ES", "43005"));
  assert.throws(() => buildCheckoutQuote([line, line], [], "ES", "43005"));
  assert.throws(() => buildCheckoutQuote([line], [], "ES", "43005", "promo"));
  for (const bad of [{ ...line, productId: "p1" }, { ...line, quantity: 2 }, { ...line, price: 1 }, { ...line, plate: undefined }]) {
    assert.equal(checkoutQuoteSchema.safeParse({ items: [bad], country: "ES" }).success, false);
  }
  assert.equal(checkoutCreateSchema.safeParse({ items: [line], country: "ES" }).success, false);
});
