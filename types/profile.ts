import {
  DEFAULT_CUSTOM_ASPECT_HEIGHT,
  DEFAULT_CUSTOM_ASPECT_WIDTH,
  DEFAULT_POST_ASPECT_RATIO,
  type PostAspectRatioId,
} from "./aspectRatio";

export type Profile = {
  handle: string;
  displayName: string;
  // Native builds store a filename under documentDirectory/images.
  // Web keeps the picker uri because there is no documents directory.
  avatarFilename?: string;
  avatarUri?: string;
  postAspectRatio: PostAspectRatioId;
  customAspectWidth: number;
  customAspectHeight: number;
  developerMode: boolean;
};

export const DEFAULT_PROFILE: Profile = {
  handle: "handle",
  displayName: "Display Name",
  postAspectRatio: DEFAULT_POST_ASPECT_RATIO,
  customAspectWidth: DEFAULT_CUSTOM_ASPECT_WIDTH,
  customAspectHeight: DEFAULT_CUSTOM_ASPECT_HEIGHT,
  developerMode: false,
};
