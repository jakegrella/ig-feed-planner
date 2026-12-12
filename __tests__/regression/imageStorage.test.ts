import type { ImageData } from "../../types/imageData";
import { coverPhotoUri, photoSourceUri } from "../../utils/imageStorage";

jest.mock("expo-file-system/legacy", () => ({
  documentDirectory: "file:///documents/",
}));

/**
 * Regression: cover/thumbnail URIs must resolve from the first photo using the
 * documents directory on native builds.
 */
describe("regression: image storage URIs", () => {
  it("builds native photo URIs under documentDirectory/images", () => {
    expect(photoSourceUri({ filename: "shot.jpg" })).toBe(
      "file:///documents/images/shot.jpg"
    );
  });

  it("uses the first photo as the cover", () => {
    const post: ImageData = {
      key: "a",
      photos: [{ filename: "cover.jpg" }, { filename: "two.jpg" }],
      caption: "",
      pinned: false,
      disabledDrag: false,
      disabledReSorted: false,
    };

    expect(coverPhotoUri(post)).toBe("file:///documents/images/cover.jpg");
  });

  it("returns undefined when there are no photos", () => {
    const post: ImageData = {
      key: "empty",
      photos: [],
      caption: "",
      pinned: false,
      disabledDrag: false,
      disabledReSorted: false,
    };

    expect(coverPhotoUri(post)).toBeUndefined();
  });
});
