import hashes from './gallery-preview-hashes.json';

// Keep the full set server-side. Only URLs for verified, bundled files are
// passed to a product page, including after image reordering in the admin.
const previews = new Set(hashes);
const prefix = 'https://19e3cavvu8vlpeyt.public.blob.vercel-storage.com/products/import-20261215/';

export function galleryImages(images: { url: string; alt?: string | null }[], translatedAlt?: string) {
  return images.map(({ url, alt }, index) => {
    const image = { url, alt: translatedAlt ?? alt };
    if (!index || !url.startsWith(prefix) || !url.endsWith('.webp')) return image;
    const hash = url.slice(prefix.length, -5);
    return previews.has(hash) ? { ...image, preview: '/miniaturas/96-v1/' + hash + '.webp' } : image;
  });
}
