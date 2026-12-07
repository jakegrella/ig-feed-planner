import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import type { ImageData, PostPhoto } from "../types/imageData";
import { storeImage } from "./imageStorage";

type LegacyImageData = Partial<ImageData> & {
  key?: string;
  filename?: string;
  uri?: string;
  photos?: PostPhoto[];
  caption?: string;
  pinned?: boolean;
  disabledDrag?: boolean;
  disabledReSorted?: boolean;
};

const migratePhoto = async (photo: PostPhoto): Promise<PostPhoto> => {
  if (
    FileSystem.documentDirectory &&
    typeof photo.uri === "string" &&
    photo.uri.includes("Library/Caches")
  ) {
    await storeImage(
      photo.uri,
      `${FileSystem.documentDirectory}images/${photo.filename}`
    );
  }

  if (FileSystem.documentDirectory) {
    const { uri: _uri, ...rest } = photo;
    return rest;
  }

  return photo;
};

export const migrateImageData = async (
  data: LegacyImageData[]
): Promise<ImageData[]> => {
  const migrated: ImageData[] = [];

  for (const item of data) {
    const caption = item.caption ?? "";
    const pinned = item.pinned ?? false;
    const disabledDrag = item.disabledDrag ?? false;
    const disabledReSorted = item.disabledReSorted ?? false;
    const key = item.key ?? Crypto.randomUUID();

    let photos: PostPhoto[] = Array.isArray(item.photos)
      ? [...item.photos]
      : [];

    // Legacy single-photo posts stored filename/uri on the post itself.
    if (photos.length === 0 && item.filename) {
      photos = [
        {
          filename: item.filename,
          ...(item.uri ? { uri: item.uri } : {}),
        },
      ];
    }

    if (photos.length === 0) {
      const filename = `${Crypto.randomUUID()}.jpg`;
      photos = [{ filename }];
    }

    photos = await Promise.all(photos.map((photo) => migratePhoto(photo)));

    migrated.push({
      key,
      photos,
      caption,
      pinned,
      disabledDrag,
      disabledReSorted,
    });
  }

  return migrated;
};
