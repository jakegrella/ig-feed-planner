import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system/legacy";
import { DEFAULT_PROFILE, type Profile } from "../types/profile";
import type { AvatarFields } from "./avatarEdits";
import { deleteDirectoryItem } from "./imageStorage";

const PROFILE_KEY = "profile";

export const getProfile = async (): Promise<Profile> => {
  try {
    const jsonValue = await AsyncStorage.getItem(PROFILE_KEY);
    if (jsonValue == null) return DEFAULT_PROFILE;
    const parsed = JSON.parse(jsonValue);

    // Migrate briefly-used 16:9 preset to custom.
    if (parsed.postAspectRatio === "16:9") {
      parsed.postAspectRatio = "custom";
      parsed.customAspectWidth =
        parsed.customAspectWidth ?? DEFAULT_PROFILE.customAspectWidth;
      parsed.customAspectHeight =
        parsed.customAspectHeight ?? DEFAULT_PROFILE.customAspectHeight;
    }

    return { ...DEFAULT_PROFILE, ...parsed };
  } catch (error) {
    console.error("error fetching profile", error);
    return DEFAULT_PROFILE;
  }
};

export const saveProfile = async (profile: Profile): Promise<void> => {
  try {
    await AsyncStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  } catch (error) {
    console.error("error saving profile", error);
  }
};

export const avatarSourceUri = (avatar: AvatarFields): string | undefined => {
  if (FileSystem.documentDirectory && avatar.avatarFilename) {
    return `${FileSystem.documentDirectory}images/${avatar.avatarFilename}`;
  }
  return avatar.avatarUri;
};

export const clearAvatarFile = async (
  filename: string | undefined
): Promise<void> => {
  if (filename) {
    await deleteDirectoryItem(filename);
  }
};
