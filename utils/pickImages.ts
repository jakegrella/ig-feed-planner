import * as Crypto from "expo-crypto";
import * as ImagePicker from "expo-image-picker";
import type { PostPhoto } from "../types/imageData";
import { imagesDirectoryUri, storeImage } from "./imageStorage";

async function storePickedAsset(
  asset: ImagePicker.ImagePickerAsset
): Promise<PostPhoto> {
  const id = Crypto.randomUUID();
  const filename = `${id}-${asset.fileName || asset.mimeType || ".jpg"}`;
  const dir = imagesDirectoryUri();
  const newUri = dir ? `${dir}${filename}` : asset.uri;

  try {
    await storeImage(asset.uri, newUri);
  } catch (error) {
    console.error("error storing picked image", error);
  }

  return dir ? { filename } : { filename, uri: newUri };
}

/** Opens the system picker and stores selected images. Returns null if canceled. */
export async function pickAndStorePhotos(options?: {
  allowsMultipleSelection?: boolean;
}): Promise<PostPhoto[] | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsMultipleSelection: options?.allowsMultipleSelection ?? true,
  });

  if (result.canceled || result.assets.length === 0) return null;

  return Promise.all(result.assets.map(storePickedAsset));
}
