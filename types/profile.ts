import {
  DEFAULT_CUSTOM_ASPECT_HEIGHT,
  DEFAULT_CUSTOM_ASPECT_WIDTH,
  DEFAULT_POST_ASPECT_RATIO,
  type PostAspectRatioId,
} from "./aspectRatio";

export type Profile = {
  handle: string;
  displayName: string;
  /** Native: filename under documentDirectory/images. */
  avatarFilename?: string;
  /** Web: picker uri when documents directory is unavailable. */
  avatarUri?: string;
  postAspectRatio: PostAspectRatioId;
  customAspectWidth: number;
  customAspectHeight: number;
  /** Enables debug borders and home-screen clear/log tools. */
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
