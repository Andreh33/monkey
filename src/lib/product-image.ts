// This batch uses square packshots, often with wheels or diagrams right at the edges.
export function productImageFit(url?: string) {
  return url?.includes("/products/import-20261215/") ? "bg-white object-contain p-[3%]" : "object-cover";
}
