import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import Icon from "@expo/vector-icons/Ionicons";
import { DEFAULT_PROFILE, type Profile } from "../types/profile";
import { avatarSourceUri, getProfile } from "../utils/profileStorage";

export default function ProfileHeader() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const textColor = colorScheme === "light" ? "#000000" : "#ffffff";
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);

  useFocusEffect(
    useCallback(() => {
      const load = async () => {
        setProfile(await getProfile());
      };
      load();
    }, [])
  );

  const avatarUri = avatarSourceUri(profile);

  return (
    <View style={styles.container}>
      <View style={styles.info}>
        {avatarUri ? (
          <Image source={{ uri: avatarUri }} style={styles.avatar} />
        ) : (
          <View style={[styles.avatar, styles.avatarPlaceholder]} />
        )}
        <View style={styles.nameColumn}>
          <Text style={[styles.handle, { color: textColor }]}>
            {profile.handle}
          </Text>
          <Text style={[styles.displayName, { color: textColor }]}>
            {profile.displayName}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        onPress={() => router.push("/settings")}
        hitSlop={12}
        accessibilityLabel="Settings"
      >
        <Icon name="settings-outline" size={20} color={textColor} />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
    paddingBottom: 20,
  },
  info: {
    flexDirection: "row",
    alignItems: "flex-start",
    justifyContent: "flex-start",
    gap: 12,
  },
  avatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
  },
  avatarPlaceholder: {
    backgroundColor: "#3B6EF5",
  },
  nameColumn: {
    flexDirection: "column",
    alignItems: "flex-start",
    justifyContent: "center",
    paddingTop: 8,
  },
  handle: {
    fontSize: 16,
    fontWeight: "700",
  },
  displayName: {
    fontSize: 12,
    marginTop: 2,
  },
});
