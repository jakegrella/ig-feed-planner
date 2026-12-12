import type { ImageData } from "../types/imageData";

/** Carousel badge is hidden on pinned posts so it doesn't stack under the pin. */
export function shouldShowCarouselBadge(
  item: Pick<ImageData, "pinned" | "photos">
): boolean {
  return item.photos.length > 1 && !item.pinned;
}
