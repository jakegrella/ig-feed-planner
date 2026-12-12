import { darkTheme, getTheme, lightTheme, palette } from "../../theme";

/**
 * Regression: screens should read from the shared theme instead of hardcoded
 * light/dark hex pairs scattered across the app.
 */
describe("regression: theme", () => {
  it("returns light theme for light, null, and undefined schemes", () => {
    expect(getTheme("light")).toBe(lightTheme);
    expect(getTheme(null)).toBe(lightTheme);
    expect(getTheme(undefined)).toBe(lightTheme);
  });

  it("returns dark theme for dark scheme", () => {
    expect(getTheme("dark")).toBe(darkTheme);
  });

  it("keeps inverted FAB colors across schemes", () => {
    expect(lightTheme.fabBackground).toBe(palette.black);
    expect(lightTheme.fabIcon).toBe(palette.white);
    expect(darkTheme.fabBackground).toBe(palette.white);
    expect(darkTheme.fabIcon).toBe(palette.black);
  });

  it("exposes shared accent and like colors in both schemes", () => {
    expect(lightTheme.accent).toBe(palette.accent);
    expect(darkTheme.accent).toBe(palette.accent);
    expect(lightTheme.like).toBe(palette.like);
    expect(darkTheme.like).toBe(palette.like);
  });
});
