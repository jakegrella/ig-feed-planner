export type PostAspectRatioId = "1:1" | "4:5" | "3:4" | "custom";

export type PostAspectRatioOption = {
  id: PostAspectRatioId;
  label: string;
  /** width / height — omitted for custom */
  ratio?: number;
};

export const POST_ASPECT_RATIO_OPTIONS: PostAspectRatioOption[] = [
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "3:4", label: "3:4", ratio: 3 / 4 },
  { id: "custom", label: "Custom" },
];

export const DEFAULT_POST_ASPECT_RATIO: PostAspectRatioId = "3:4";
export const DEFAULT_CUSTOM_ASPECT_WIDTH = 16;
export const DEFAULT_CUSTOM_ASPECT_HEIGHT = 9;

export const getPresetAspectRatio = (
  id: PostAspectRatioId | undefined
): number => {
  const option = POST_ASPECT_RATIO_OPTIONS.find((item) => item.id === id);
  if (option?.ratio) return option.ratio;
  return POST_ASPECT_RATIO_OPTIONS.find(
    (item) => item.id === DEFAULT_POST_ASPECT_RATIO
  )!.ratio!;
};

export const resolvePostAspectRatio = ({
  postAspectRatio,
  customAspectWidth,
  customAspectHeight,
}: {
  postAspectRatio?: PostAspectRatioId | string;
  customAspectWidth?: number;
  customAspectHeight?: number;
}): number => {
  // Migrate briefly-used 16:9 preset to custom.
  if (postAspectRatio === "16:9") {
    return DEFAULT_CUSTOM_ASPECT_WIDTH / DEFAULT_CUSTOM_ASPECT_HEIGHT;
  }

  if (postAspectRatio === "custom") {
    const width = customAspectWidth ?? DEFAULT_CUSTOM_ASPECT_WIDTH;
    const height = customAspectHeight ?? DEFAULT_CUSTOM_ASPECT_HEIGHT;
    if (width > 0 && height > 0) return width / height;
    return DEFAULT_CUSTOM_ASPECT_WIDTH / DEFAULT_CUSTOM_ASPECT_HEIGHT;
  }

  return getPresetAspectRatio(postAspectRatio as PostAspectRatioId | undefined);
};
