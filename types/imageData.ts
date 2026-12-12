/** One image inside a post. Carousel posts have multiple photos. */
export type PostPhoto = {
  filename: string;
  /**
   * Present when the photo cannot be copied into the app documents directory
   * (web). Native builds resolve the file from `filename` under
   * documentDirectory/images.
   */
  uri?: string;
};

/**
 * One planned feed post.
 * `disabledDrag` / `disabledReSorted` stay in sync with `pinned` so pinned
 * posts stay locked at the top of the grid.
 */
export type ImageData = {
  key: string;
  photos: PostPhoto[];
  caption: string;
  pinned: boolean;
  disabledDrag: boolean;
  disabledReSorted: boolean;
};
