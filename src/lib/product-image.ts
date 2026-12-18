// Square product photos have wheels or diagrams right at the edges.
export function productImageFit(url?: string) {
  return url?.includes("/products/import-20261215/") || url?.includes("/products/ecoxtrem-s03x/")
    ? "bg-white object-contain p-[3%]"
    : "object-cover";
}
