import { shouldShowCarouselBadge } from "../../utils/gridBadges";

/**
 * Regression: pinned multi-photo posts used to show both the pin and the
 * carousel badge stacked in the corner.
 */
describe("regression: grid badges", () => {
  it("shows the carousel badge for unpinned multi-photo posts", () => {
    expect(
      shouldShowCarouselBadge({
        pinned: false,
        photos: [{ filename: "a.jpg" }, { filename: "b.jpg" }],
      })
    ).toBe(true);
  });

  it("hides the carousel badge when the post is pinned", () => {
    expect(
      shouldShowCarouselBadge({
        pinned: true,
        photos: [{ filename: "a.jpg" }, { filename: "b.jpg" }],
      })
    ).toBe(false);
  });

  it("hides the carousel badge for single-photo posts", () => {
    expect(
      shouldShowCarouselBadge({
        pinned: false,
        photos: [{ filename: "a.jpg" }],
      })
    ).toBe(false);
  });
});
