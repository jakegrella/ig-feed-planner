import { migrateImageData } from "../../utils/migrateImageData";

jest.mock("expo-crypto", () => ({
  randomUUID: jest.fn(() => "generated-uuid"),
}));

jest.mock("expo-file-system/legacy", () => ({
  documentDirectory: null,
}));

jest.mock("../../utils/imageStorage", () => ({
  storeImage: jest.fn(),
}));

/**
 * Regression: older single-photo posts stored filename/uri on the post root.
 * Migration must lift those into photos[] without dropping captions/pins.
 */
describe("regression: migrateImageData", () => {
  it("converts legacy single-photo posts into the photos array shape", async () => {
    const migrated = await migrateImageData([
      {
        key: "legacy-1",
        filename: "old.jpg",
        uri: "blob:legacy",
        caption: "from v1",
        pinned: true,
      },
    ]);

    expect(migrated).toEqual([
      {
        key: "legacy-1",
        photos: [{ filename: "old.jpg", uri: "blob:legacy" }],
        caption: "from v1",
        pinned: true,
        disabledDrag: false,
        disabledReSorted: false,
      },
    ]);
  });

  it("preserves modern multi-photo posts", async () => {
    const migrated = await migrateImageData([
      {
        key: "modern-1",
        photos: [{ filename: "a.jpg" }, { filename: "b.jpg" }],
        caption: "carousel",
        pinned: false,
        disabledDrag: false,
        disabledReSorted: false,
      },
    ]);

    expect(migrated[0].photos).toHaveLength(2);
    expect(migrated[0].caption).toBe("carousel");
  });

  it("fills defaults when optional fields are missing", async () => {
    const migrated = await migrateImageData([
      {
        filename: "only-file.jpg",
      },
    ]);

    expect(migrated[0]).toMatchObject({
      key: "generated-uuid",
      caption: "",
      pinned: false,
      disabledDrag: false,
      disabledReSorted: false,
      photos: [{ filename: "only-file.jpg" }],
    });
  });
});
