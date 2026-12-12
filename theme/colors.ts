import type { ColorSchemeName } from "react-native";

/**
 * Single source of truth for app colors.
 * Prefer `useTheme()` in components; use `palette` only in static StyleSheets.
 */
export const palette = {
  white: "#ffffff",
  black: "#000000",
  accent: "#3B6EF5",
  accentSoftLight: "#eef3ff",
  accentSoftDark: "#122039",
  danger: "#FF7083",
  success: "#CFF27E",
  like: "#FF3040",
  placeholder: "#dddddd",
  disabled: "#b0b3bf",
  mutedLight: "#666666",
  mutedDark: "#aaaaaa",
  borderLight: "#e0e0e0",
  borderDark: "#333333",
  surfaceLight: "#ebebeb",
  surfaceDark: "#141414",
  overlay: "rgba(0, 0, 0, 0.65)",
  dotInactive: "rgba(128, 128, 128, 0.5)",
  likedByAvatar1: "#3B6EF5",
  likedByAvatar2: "#6B8FF7",
  likedByAvatar3: "#9BB3F9",
} as const;

export type Theme = {
  background: string;
  text: string;
  muted: string;
  border: string;
  surface: string;
  accent: string;
  accentSoft: string;
  onAccent: string;
  danger: string;
  success: string;
  like: string;
  placeholder: string;
  disabled: string;
  overlay: string;
  onOverlay: string;
  dotInactive: string;
  fabBackground: string;
  fabIcon: string;
  likedByAvatars: [string, string, string];
};

export const lightTheme: Theme = {
  background: palette.white,
  text: palette.black,
  muted: palette.mutedLight,
  border: palette.borderLight,
  surface: palette.surfaceLight,
  accent: palette.accent,
  accentSoft: palette.accentSoftLight,
  onAccent: palette.white,
  danger: palette.danger,
  success: palette.success,
  like: palette.like,
  placeholder: palette.placeholder,
  disabled: palette.disabled,
  overlay: palette.overlay,
  onOverlay: palette.white,
  dotInactive: palette.dotInactive,
  fabBackground: palette.black,
  fabIcon: palette.white,
  likedByAvatars: [
    palette.likedByAvatar1,
    palette.likedByAvatar2,
    palette.likedByAvatar3,
  ],
};

export const darkTheme: Theme = {
  background: palette.black,
  text: palette.white,
  muted: palette.mutedDark,
  border: palette.borderDark,
  surface: palette.surfaceDark,
  accent: palette.accent,
  accentSoft: palette.accentSoftDark,
  onAccent: palette.white,
  danger: palette.danger,
  success: palette.success,
  like: palette.like,
  placeholder: palette.placeholder,
  disabled: palette.disabled,
  overlay: palette.overlay,
  onOverlay: palette.white,
  dotInactive: palette.dotInactive,
  fabBackground: palette.white,
  fabIcon: palette.black,
  likedByAvatars: [
    palette.likedByAvatar1,
    palette.likedByAvatar2,
    palette.likedByAvatar3,
  ],
};

export function getTheme(
  scheme: ColorSchemeName | null | undefined
): Theme {
  return scheme === "dark" ? darkTheme : lightTheme;
}
