import * as FileSystem from "expo-file-system/legacy";
import type { ImageData, PostPhoto } from "../types/imageData";

export const photoSourceUri = (photo: PostPhoto) =>
  FileSystem.documentDirectory
    ? `${FileSystem.documentDirectory}images/${photo.filename}`
    : photo.uri;

export const coverPhotoUri = (item: ImageData) => {
  const cover = item.photos[0];
  return cover ? photoSourceUri(cover) : undefined;
};

export const deleteDirectoryItem = async (filename: string) => {
  try {
    await FileSystem.deleteAsync(
      FileSystem.documentDirectory + "images/" + filename
    );
    console.log("successfully deleted directory item");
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
  if (!FileSystem.documentDirectory) return;
  try {
    await FileSystem.makeDirectoryAsync(
      FileSystem.documentDirectory + "images/",
      { intermediates: true }
    );
    await FileSystem.copyAsync({ from: cacheUri, to: desiredUri });
  } catch (error) {
    console.error("failed to add file to dir", error);
  }
};
