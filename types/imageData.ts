export type PostPhoto = {
  filename: string;
  // Present when the photo cannot be copied into the app documents directory
  // (web). Native builds keep using filename under documentDirectory.
  uri?: string;
};

export type ImageData = {
  key: string;
  photos: PostPhoto[];
  caption: string;
  pinned: boolean;
  disabledDrag: boolean;
  disabledReSorted: boolean;
};
