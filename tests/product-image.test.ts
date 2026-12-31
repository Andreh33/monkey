import assert from "node:assert/strict";
import test from "node:test";
import { getImageProps } from "next/image";
import { readdirSync } from "node:fs";
import { galleryPreviewProps, productImageProps } from "../src/lib/product-image";
import { galleryImages } from "../src/lib/gallery-previews";
import hashes from "../src/lib/gallery-preview-hashes.json";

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

test("the first thumbnail reuses the gallery preload for all sources", () => {
  const src = "/imagenes/local-01.jpeg";
  assert.deepEqual(productImageProps(src, "thumbnail", true), productImageProps(src, "gallery"));
});

test("small search and cart fallbacks keep the existing responsive choices", () => {
  for (const [slot, sizes, width] of [["search", "44px", 96], ["drawer", "64px", 128], ["cart", "112px", 256]] as const) {
    for (const src of ["/imagenes/local-01.jpeg", "/productos/portada.webp"]) {
      const before = getImageProps({ src, alt: "", fill: true, sizes }).props;
      const after = getImageProps({ ...productImageProps(src, slot), alt: "", fill: true }).props;
      assert.equal(new URL(after.src, "https://shop.test").searchParams.get("w"), String(width));
      assert.deepEqual({ ...after, src: before.src }, before);
    }
  }
});

test("only verified local previews enter the secondary image srcset", () => {
  const dir = "public/miniaturas/96-v1";
  assert.deepEqual(readdirSync(dir).sort(), hashes.map(hash => hash + ".webp"));
  const url = original.replace("a".repeat(64), hashes[0]);
  const gallery = galleryImages([{ url }, { url }, { url: original }, { url: "https://example.com/" + hashes[0] + ".webp" }], "Test");
  assert.deepEqual(gallery[0], { url, alt: "Test" });
  assert.deepEqual(gallery[1], { url, alt: "Test", preview: "/miniaturas/96-v1/" + hashes[0] + ".webp" });
  assert.ok(!("preview" in gallery[2]) && !("preview" in gallery[3]));
  const src = "/imagenes/local-01.jpeg";
  const preview = "/miniaturas/96-v1/" + hashes[0] + ".webp";
  const before = getImageProps({ ...productImageProps(src, "thumbnail"), alt: "Test", fill: true }).props;
  const after = galleryPreviewProps(src, "Test", preview);
  assert.ok(after.srcSet?.includes(preview + " 96w"));
  const otherCandidates = (set?: string) => set?.split(", ").filter(item => !item.endsWith(" 96w"));
  assert.deepEqual(otherCandidates(after.srcSet), otherCandidates(before.srcSet));
  assert.deepEqual({ ...after, srcSet: before.srcSet }, before);
});
