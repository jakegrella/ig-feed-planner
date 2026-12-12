import * as FileSystem from "expo-file-system/legacy";
import type { ImageData, PostPhoto } from "../types/imageData";

/** Native builds store images under documentDirectory/images. */
export const imagesDirectoryUri = () =>
  FileSystem.documentDirectory
    ? `${FileSystem.documentDirectory}images/`
    : undefined;

export const photoSourceUri = (photo: PostPhoto) => {
  const dir = imagesDirectoryUri();
  return dir ? `${dir}${photo.filename}` : photo.uri;
};

export const coverPhotoUri = (item: ImageData) => {
  const cover = item.photos[0];
  return cover ? photoSourceUri(cover) : undefined;
};

export const deleteDirectoryItem = async (filename: string) => {
  const dir = imagesDirectoryUri();
  if (!dir) return;
  try {
    await FileSystem.deleteAsync(`${dir}${filename}`);
  } catch (error) {
    console.error("error deleting directory item", error);
  }
};

export const deletePostPhotos = async (item: ImageData) => {
  await Promise.all(
    item.photos.map((photo) => deleteDirectoryItem(photo.filename))
  );
};

export const storeImage = async (cacheUri: string, desiredUri: string) => {
  const dir = imagesDirectoryUri();
  if (!dir) return;
  try {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
    await FileSystem.copyAsync({ from: cacheUri, to: desiredUri });
  } catch (error) {
    console.error("failed to add file to dir", error);
  }
};
