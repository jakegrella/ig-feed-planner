import type { ImageData } from "../../types/imageData";
import {
  CAPTION_PLACEHOLDER,
  getCaptionDisplay,
  updatePostCaption,
} from "../../utils/captionEdits";

/**
 * Regression: caption save previously mutated post objects in place after a
 * shallow array copy, which could fail to update reliably in React state.
 */
const makePost = (overrides: Partial<ImageData> = {}): ImageData => ({
  key: "post-1",
  photos: [{ filename: "a.jpg" }],
  caption: "",
  pinned: false,
  disabledDrag: false,
  disabledReSorted: false,
  ...overrides,
});

describe("regression: captions", () => {
  it("saves captions immutably so React state updates reliably", () => {
    const original = makePost({ key: "a", caption: "" });
    const imageData = [original];

    const next = updatePostCaption(imageData, "a", "hello from simulator");

    expect(next[0].caption).toBe("hello from simulator");
    expect(original.caption).toBe("");
    expect(next[0]).not.toBe(original);
  });

  it("persists captions through an AsyncStorage-style JSON round-trip", () => {
    const imageData = [makePost({ key: "a", caption: "" })];
    const updated = updatePostCaption(imageData, "a", "keep this");
    const reloaded = JSON.parse(JSON.stringify(updated)) as ImageData[];

    expect(getCaptionDisplay(reloaded[0].caption)).toEqual({
      text: "keep this",
      isPlaceholder: false,
    });
  });

  it("shows placeholder copy until a real caption exists", () => {
    expect(getCaptionDisplay("").text).toBe(CAPTION_PLACEHOLDER);
    expect(getCaptionDisplay("").isPlaceholder).toBe(true);
    expect(getCaptionDisplay("live caption").isPlaceholder).toBe(false);
  });

  it("does not clobber sibling posts when saving one caption", () => {
    const imageData = [
      makePost({ key: "a", caption: "first" }),
      makePost({ key: "b", caption: "second" }),
    ];

    const next = updatePostCaption(imageData, "a", "first updated");

    expect(next.map((post) => post.caption)).toEqual([
      "first updated",
      "second",
    ]);
  });
});
