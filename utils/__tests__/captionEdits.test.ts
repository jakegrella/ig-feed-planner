import type { ImageData } from "../../types/imageData";
import {
  CAPTION_PLACEHOLDER,
  getCaptionDisplay,
  updatePostCaption,
} from "../captionEdits";

const makePost = (overrides: Partial<ImageData> = {}): ImageData => ({
  key: "post-1",
  photos: [{ filename: "a.jpg" }],
  caption: "",
  pinned: false,
  disabledDrag: false,
  disabledReSorted: false,
  ...overrides,
});

describe("getCaptionDisplay", () => {
  it("shows the placeholder when caption is empty", () => {
    expect(getCaptionDisplay("")).toEqual({
      text: CAPTION_PLACEHOLDER,
      isPlaceholder: true,
    });
  });

  it("shows the placeholder when caption is only whitespace", () => {
    expect(getCaptionDisplay("   ")).toEqual({
      text: CAPTION_PLACEHOLDER,
      isPlaceholder: true,
    });
  });

  it("shows the placeholder when caption is undefined", () => {
    expect(getCaptionDisplay(undefined)).toEqual({
      text: CAPTION_PLACEHOLDER,
      isPlaceholder: true,
    });
  });

  it("returns the trimmed caption when present", () => {
    expect(getCaptionDisplay("  hello world  ")).toEqual({
      text: "hello world",
      isPlaceholder: false,
    });
  });
});

describe("updatePostCaption", () => {
  it("saves a new caption onto the matching post", () => {
    const imageData = [
      makePost({ key: "a", caption: "" }),
      makePost({ key: "b", caption: "old" }),
    ];

    const next = updatePostCaption(imageData, "b", "new caption");

    expect(next[1].caption).toBe("new caption");
    expect(next[0].caption).toBe("");
  });

  it("can clear a caption back to empty", () => {
    const imageData = [makePost({ key: "a", caption: "something" })];

    const next = updatePostCaption(imageData, "a", "");

    expect(next[0].caption).toBe("");
    expect(getCaptionDisplay(next[0].caption).isPlaceholder).toBe(true);
  });

  it("does not mutate the original array or post objects", () => {
    const original = makePost({ key: "a", caption: "before" });
    const imageData = [original];

    const next = updatePostCaption(imageData, "a", "after");

    expect(original.caption).toBe("before");
    expect(imageData[0].caption).toBe("before");
    expect(next).not.toBe(imageData);
    expect(next[0]).not.toBe(original);
    expect(next[0].caption).toBe("after");
  });

  it("returns the same array reference when the key is missing", () => {
    const imageData = [makePost({ key: "a" })];

    const next = updatePostCaption(imageData, "missing", "nope");

    expect(next).toBe(imageData);
  });

  it("survives JSON round-trip the same way AsyncStorage persists", () => {
    const imageData = [
      makePost({ key: "post-1", caption: "" }),
      makePost({ key: "post-2", caption: "keep me" }),
    ];

    const updated = updatePostCaption(imageData, "post-1", "just added");
    const persisted = JSON.parse(JSON.stringify(updated)) as ImageData[];

    expect(persisted[0].caption).toBe("just added");
    expect(persisted[1].caption).toBe("keep me");
    expect(getCaptionDisplay(persisted[0].caption)).toEqual({
      text: "just added",
      isPlaceholder: false,
    });
  });

  it("replacing an existing caption keeps other post fields intact", () => {
    const imageData = [
      makePost({
        key: "a",
        caption: "old",
        pinned: true,
        photos: [{ filename: "one.jpg" }, { filename: "two.jpg" }],
      }),
    ];

    const next = updatePostCaption(imageData, "a", "updated");

    expect(next[0]).toEqual({
      key: "a",
      caption: "updated",
      pinned: true,
      disabledDrag: false,
      disabledReSorted: false,
      photos: [{ filename: "one.jpg" }, { filename: "two.jpg" }],
    });
  });
});
