import {
  DEFAULT_CUSTOM_ASPECT_HEIGHT,
  DEFAULT_CUSTOM_ASPECT_WIDTH,
  DEFAULT_POST_ASPECT_RATIO,
  getPresetAspectRatio,
  resolvePostAspectRatio,
} from "../../types/aspectRatio";

/**
 * Regression: detail/feed framing must follow the profile aspect ratio,
 * including the old 16:9 preset that was migrated to custom.
 */
describe("regression: aspect ratio", () => {
  it("defaults to the 3:4 preset", () => {
    expect(DEFAULT_POST_ASPECT_RATIO).toBe("3:4");
    expect(getPresetAspectRatio(undefined)).toBe(3 / 4);
    expect(resolvePostAspectRatio({})).toBe(3 / 4);
  });

  it("resolves built-in presets", () => {
    expect(resolvePostAspectRatio({ postAspectRatio: "1:1" })).toBe(1);
    expect(resolvePostAspectRatio({ postAspectRatio: "4:5" })).toBe(4 / 5);
    expect(resolvePostAspectRatio({ postAspectRatio: "3:4" })).toBe(3 / 4);
  });

  it("resolves custom width/height", () => {
    expect(
      resolvePostAspectRatio({
        postAspectRatio: "custom",
        customAspectWidth: 9,
        customAspectHeight: 16,
      })
    ).toBe(9 / 16);
  });

  it("falls back for invalid custom dimensions", () => {
    expect(
      resolvePostAspectRatio({
        postAspectRatio: "custom",
        customAspectWidth: 0,
        customAspectHeight: 16,
      })
    ).toBe(DEFAULT_CUSTOM_ASPECT_WIDTH / DEFAULT_CUSTOM_ASPECT_HEIGHT);
  });

  it("maps the retired 16:9 preset to the custom default ratio", () => {
    expect(resolvePostAspectRatio({ postAspectRatio: "16:9" })).toBe(
      DEFAULT_CUSTOM_ASPECT_WIDTH / DEFAULT_CUSTOM_ASPECT_HEIGHT
    );
  });
});
