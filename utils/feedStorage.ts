import AsyncStorage from "@react-native-async-storage/async-storage";
import { STORAGE_KEYS } from "../constants/storage";
import type { ImageData } from "../types/imageData";
import { migrateImageData } from "./migrateImageData";

export async function loadFeed(): Promise<ImageData[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEYS.feed);
    if (jsonValue == null) return [];
    return migrateImageData(JSON.parse(jsonValue));
  } catch (error) {
    console.error("error loading feed", error);
    return [];
  }
}

export async function saveFeed(imageData: ImageData[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEYS.feed, JSON.stringify(imageData));
  } catch (error) {
    console.error("error saving feed", error);
  }
}

export async function clearFeed(): Promise<void> {
  try {
    await AsyncStorage.removeItem(STORAGE_KEYS.feed);
  } catch (error) {
    console.error("error clearing feed", error);
  }
}
