import { useColorScheme } from "react-native";
import { getTheme, type Theme } from "./colors";

export function useTheme(): Theme {
  return getTheme(useColorScheme());
}
