import assert from "node:assert/strict";
import test from "node:test";
import { GET } from "../src/app/api/matriculaciones/pago/route";
import { POST } from "../src/app/api/matriculaciones/route";
import { copy } from "../src/lib/storefront-copy";
import { DGT_REGISTRATION_PRICE, DGT_REGISTRATION_URL } from "../src/lib/dgt-registration";

test("las cuatro tiendas anuncian la misma matriculación en la DGT", () => {
  assert.equal(DGT_REGISTRATION_URL, "https://www.slgestions.com/m/monopatin");
  assert.equal(DGT_REGISTRATION_PRICE, "47 €");
  for (const locale of ["es", "fr", "it", "pt"] as const) {
    const text = copy[locale].registrationText;
    assert.ok(text.includes(DGT_REGISTRATION_PRICE));
    assert.match(text, /DGT/);
    assert.doesNotMatch(text, /24[.,]45|19[.,]50|4[.,]95|Stripe/i);
  }
});

test("el formulario retirado no acepta solicitudes ni devuelve el enlace de pago", async () => {
  for (const response of [await GET(), await POST()]) {
    assert.equal(response.status, 410);
    assert.equal(response.headers.get("cache-control"), "no-store");
    const data = await response.json();
    assert.equal(data.ok, false);
    assert.ok(!data.paymentUrl);
  }
});
