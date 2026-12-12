import type { ImageData } from "../types/imageData";

export const CAPTION_PLACEHOLDER = "add your caption here...";

export function getCaptionDisplay(caption: string | undefined): {
  text: string;
  isPlaceholder: boolean;
} {
  const trimmed = caption?.trim() ?? "";
  if (!trimmed) {
    return { text: CAPTION_PLACEHOLDER, isPlaceholder: true };
  }
  return { text: trimmed, isPlaceholder: false };
}

/** Returns a new imageData array with the matching post's caption updated. */
export function updatePostCaption(
  imageData: ImageData[],
  key: string,
  caption: string
): ImageData[] {
  const index = imageData.findIndex((item) => item.key === key);
  if (index === -1) return imageData;

  return imageData.map((item, i) =>
    i === index ? { ...item, caption } : item
  );
}
