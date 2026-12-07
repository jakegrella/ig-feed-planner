export type Profile = {
  handle: string;
  displayName: string;
  // Native builds store a filename under documentDirectory/images.
  // Web keeps the picker uri because there is no documents directory.
  avatarFilename?: string;
  avatarUri?: string;
};

export const DEFAULT_PROFILE: Profile = {
  handle: "handle",
  displayName: "Display Name",
};
