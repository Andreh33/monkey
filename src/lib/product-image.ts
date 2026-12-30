import { getImageProps } from "next/image";

// Only this import consists of content-addressed, already compressed WebPs.
const catalogWebP = /^https:\/\/19e3cavvu8vlpeyt\.public\.blob\.vercel-storage\.com\/products\/import-20261215\/[a-f0-9]{64}\.webp$/;

const imageSlots = {
  // The storefront container stops at 1440px. Cards use 1, 2 or 3 columns.
  card: { sizes: "(min-width: 1440px) 432px, (min-width: 1024px) 31vw, (min-width: 640px) 46vw, calc(100vw - 48px)", width: 540 },
  // On tablets and desktops the thumbnail rail takes 96px of the gallery.
  gallery: { sizes: "(min-width: 1440px) 665px, (min-width: 1024px) 47vw, (min-width: 768px) calc(100vw - 160px), calc(100vw - 48px)", width: 600 },
  thumbnail: { sizes: "(min-width: 768px) 80px, 64px", width: 80 },
};

export function productImageProps(src: string, slot: keyof typeof imageSlots, isCover = false) {
  // The first thumbnail can reuse the preload. Keep other thumbnails small.
  if ((slot !== "thumbnail" || isCover) && catalogWebP.test(src)) {
    return { src, unoptimized: true };
  }
  const { sizes, width } = imageSlots[slot];
  // Next's fixed-width fallback is 2x. Keep the responsive srcset for browsers,
  // without pointing clients that only read src at a 3840px transformation.
  const { props } = getImageProps({ src, alt: "", width, height: width });
  return { src, sizes, overrideSrc: props.src };
}

// Square product photos have wheels or diagrams right at the edges.
export function productImageFit(url?: string) {
  return url?.includes("/products/import-20261215/") || url?.includes("/products/ecoxtrem-s03x/")
    ? "bg-white object-contain p-[3%]"
    : "object-cover";
}
