import assert from "node:assert/strict";
import test from "node:test";
import { getImageProps } from "next/image";
import { productImageProps } from "../src/lib/product-image";

const original = "https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/import-20261215/" + "a".repeat(64) + ".webp";

test("imported WebP cards, covers and the initial thumbnail share one cached URL", () => {
  for (const options of [
    productImageProps(original, "card"),
    productImageProps(original, "gallery"),
    productImageProps(original, "thumbnail", true),
  ]) {
    const { props } = getImageProps({ ...options, alt: "Producto", fill: true });
    assert.equal(props.src, original);
    assert.equal(props.srcSet, undefined);
    assert.equal(props.alt, "Producto");
  }
});

test("keep responsive widths and modest src fallbacks for other photos", () => {
  for (const [slot, width] of [["thumbnail", 256], ["card", 1080], ["gallery", 1200]] as const) {
    const options = productImageProps("/imagenes/local-01.jpeg", slot);
    const { props } = getImageProps({ ...options, alt: "", fill: true });
    assert.equal(new URL(props.src, "https://shop.test").searchParams.get("w"), String(width));
    assert.ok(props.srcSet?.includes(props.src));
    assert.ok(props.srcSet?.includes("1920w"));
    assert.ok(props.sizes);
  }
});
