import type { ImageData } from "../../types/imageData";
import {
  appendPostPhotos,
  countPinned,
  createPost,
  insertPostAfterPinned,
  MAX_PINNED_POSTS,
  removePost,
  togglePostPin,
  updatePostPhotos,
} from "../../utils/postEdits";

jest.mock("expo-crypto", () => ({
  randomUUID: jest.fn(() => "new-post-key"),
}));

const makePost = (overrides: Partial<ImageData> = {}): ImageData => ({
  key: "post-1",
  photos: [{ filename: "a.jpg" }],
  caption: "",
  pinned: false,
  disabledDrag: false,
  disabledReSorted: false,
  ...overrides,
});

describe("regression: post edits", () => {
  it("creates an unpinned post with the given photos", () => {
    expect(createPost([{ filename: "one.jpg" }, { filename: "two.jpg" }])).toEqual({
      key: "new-post-key",
      photos: [{ filename: "one.jpg" }, { filename: "two.jpg" }],
      caption: "",
      pinned: false,
      disabledDrag: false,
      disabledReSorted: false,
    });
  });

  it("inserts new posts below currently pinned items", () => {
    const posts = [
      makePost({ key: "pinned", pinned: true, disabledDrag: true, disabledReSorted: true }),
      makePost({ key: "free" }),
    ];
    const next = insertPostAfterPinned(posts, makePost({ key: "fresh" }));

    expect(next.map((post) => post.key)).toEqual(["pinned", "fresh", "free"]);
  });

  it("pins a post and moves it to the front", () => {
    const posts = [makePost({ key: "a" }), makePost({ key: "b" })];
    const next = togglePostPin(posts, "b");

    expect(next[0]).toMatchObject({
      key: "b",
      pinned: true,
      disabledDrag: true,
      disabledReSorted: true,
    });
    expect(countPinned(next)).toBe(1);
  });

  it("does not pin beyond the max pin limit", () => {
    const posts = Array.from({ length: MAX_PINNED_POSTS }, (_, i) =>
      makePost({
        key: `p${i}`,
        pinned: true,
        disabledDrag: true,
        disabledReSorted: true,
      })
    ).concat(makePost({ key: "extra" }));

    const next = togglePostPin(posts, "extra");

    expect(next).toBe(posts);
    expect(countPinned(next)).toBe(MAX_PINNED_POSTS);
  });

  it("updates and appends photos immutably", () => {
    const posts = [makePost({ key: "a", photos: [{ filename: "a.jpg" }] })];
    const reordered = updatePostPhotos(posts, "a", [
      { filename: "b.jpg" },
      { filename: "a.jpg" },
    ]);
    const appended = appendPostPhotos(reordered, "a", [{ filename: "c.jpg" }]);

    expect(posts[0].photos).toEqual([{ filename: "a.jpg" }]);
    expect(appended[0].photos.map((photo) => photo.filename)).toEqual([
      "b.jpg",
      "a.jpg",
      "c.jpg",
    ]);
  });

  it("removes a post by key", () => {
    const posts = [makePost({ key: "a" }), makePost({ key: "b" })];
    expect(removePost(posts, "a").map((post) => post.key)).toEqual(["b"]);
  });
});
