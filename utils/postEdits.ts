import * as Crypto from "expo-crypto";
import type { ImageData, PostPhoto } from "../types/imageData";

/** Instagram-style pin limit used by the planner. */
export const MAX_PINNED_POSTS = 3;

export function createPost(photos: PostPhoto[]): ImageData {
  return {
    key: Crypto.randomUUID(),
    photos,
    caption: "",
    pinned: false,
    disabledDrag: false,
    disabledReSorted: false,
  };
}

/** New posts land just below any currently pinned items. */
export function insertPostAfterPinned(
  posts: ImageData[],
  post: ImageData
): ImageData[] {
  const pinned = posts.filter((item) => item.pinned);
  const unpinned = posts.filter((item) => !item.pinned);
  return [...pinned, post, ...unpinned];
}

export function countPinned(posts: ImageData[]): number {
  return posts.reduce((count, item) => count + (item.pinned ? 1 : 0), 0);
}

/**
 * Toggles pin on a post and keeps pinned items sorted to the front.
 * No-ops when pinning would exceed MAX_PINNED_POSTS.
 */
export function togglePostPin(
  posts: ImageData[],
  key: string,
  maxPins = MAX_PINNED_POSTS
): ImageData[] {
  const index = posts.findIndex((item) => item.key === key);
  if (index === -1) return posts;

  const post = posts[index];
  const nextPinned = !post.pinned;
  if (nextPinned && countPinned(posts) >= maxPins) return posts;

  return posts
    .map((item, i) =>
      i === index
        ? {
            ...item,
            pinned: nextPinned,
            disabledDrag: nextPinned,
            disabledReSorted: nextPinned,
          }
        : item
    )
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
}

export function updatePostPhotos(
  posts: ImageData[],
  key: string,
  photos: PostPhoto[]
): ImageData[] {
  return posts.map((item) =>
    item.key === key ? { ...item, photos } : item
  );
}

export function appendPostPhotos(
  posts: ImageData[],
  key: string,
  photos: PostPhoto[]
): ImageData[] {
  return posts.map((item) =>
    item.key === key
      ? { ...item, photos: [...item.photos, ...photos] }
      : item
  );
}

export function removePost(posts: ImageData[], key: string): ImageData[] {
  return posts.filter((item) => item.key !== key);
}
