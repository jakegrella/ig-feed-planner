import Icon from "@expo/vector-icons/Ionicons";
import Constants from "expo-constants";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Button,
  Dimensions,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import { SafeAreaView } from "react-native-safe-area-context";
import ProfileHeader from "../components/ProfileHeader";
import SortableGrid from "../components/SortableGrid";
import { useTheme } from "../theme";
import { resolvePostAspectRatio } from "../types/aspectRatio";
import type { ImageData } from "../types/imageData";
import clearCache from "../utils/clearCache";
import deleteAllContent from "../utils/deleteAllContent";
import { loadFeed, saveFeed } from "../utils/feedStorage";
import { imagesDirectoryUri } from "../utils/imageStorage";
import { pickAndStorePhotos } from "../utils/pickImages";
import { createPost, insertPostAfterPinned } from "../utils/postEdits";
import { getProfile } from "../utils/profileStorage";

const logImagesDirectory = async () => {
  try {
    const dir = imagesDirectoryUri();
    if (!dir) {
      console.log("no documentDirectory (web?)");
      return;
    }
    const contents = await FileSystem.readDirectoryAsync(dir);
    console.log("images directory contents:", contents);
  } catch (error) {
    console.error("error fetching directory contents", error);
  }
};

export default function Index() {
  const theme = useTheme();
  const router = useRouter();
  const tileWidth = Dimensions.get("window").width / 3;
  const [aspectRatio, setAspectRatio] = useState(resolvePostAspectRatio({}));
  const tileHeight = tileWidth / aspectRatio;
  const [imageData, setImageData] = useState<ImageData[]>([]);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [developerMode, setDeveloperMode] = useState(false);
  const hasLoadedRef = useRef(false);
  const appVersion = Constants.expoConfig?.version ?? "unknown";

  const loadImageData = useCallback(async () => {
    try {
      setImageData(await loadFeed());
    } catch (error) {
      console.error(error);
    } finally {
      hasLoadedRef.current = true;
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadImageData();
      getProfile().then((profile) => {
        setAspectRatio(resolvePostAspectRatio(profile));
        setDeveloperMode(profile.developerMode);
      });
    }, [loadImageData])
  );

  useEffect(() => {
    if (!hasLoadedRef.current) return;
    saveFeed(imageData);
  }, [imageData]);

  const onAddPost = async () => {
    try {
      const photos = await pickAndStorePhotos({
        allowsMultipleSelection: true,
      });
      if (!photos) return;

      const newPost = createPost(photos);
      setImageData((prev) => insertPostAfterPinned(prev, newPost));
    } catch (error) {
      console.error(error);
    }
  };

  const onClearAll = async () => {
    await clearCache();
    await deleteAllContent();
    setImageData([]);
  };

  return (
    <SafeAreaView
      style={[
        styles.screen,
        {
          backgroundColor: theme.background,
          borderWidth: developerMode ? 2 : 0,
          borderColor: developerMode ? "red" : "transparent",
        },
      ]}
    >
      <ScrollView
        scrollEnabled={scrollEnabled}
        style={{
          borderWidth: developerMode ? 2 : 0,
          borderColor: developerMode ? "yellow" : "transparent",
        }}
      >
        <ProfileHeader />
        <SortableGrid
          key={aspectRatio}
          data={imageData}
          numColumns={3}
          itemWidth={tileWidth}
          itemHeight={tileHeight}
          onDragStart={() => setScrollEnabled(false)}
          onDragEnd={(data) => {
            setScrollEnabled(true);
            setImageData(data);
          }}
          onItemPress={(item) => {
            router.push(`/image/${item.key}`);
          }}
        />
      </ScrollView>

      {developerMode && (
        <View style={[styles.devBar, { backgroundColor: theme.surface }]}>
          <Button onPress={onClearAll} title="clr" />
          <Text style={[styles.devVersion, { color: theme.muted }]}>
            v{appVersion}
          </Text>
          <Button onPress={logImagesDirectory} title="log" />
        </View>
      )}

      <TouchableOpacity
        activeOpacity={0.8}
        style={[styles.fab, { backgroundColor: theme.fabBackground }]}
        onPress={onAddPost}
        accessibilityLabel="Add post"
      >
        <Icon name="add" size={32} color={theme.fabIcon} />
      </TouchableOpacity>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  devBar: {
    height: 60,
    paddingVertical: 10,
    paddingHorizontal: 20,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  devVersion: {
    fontSize: 12,
    fontWeight: "600",
  },
  fab: {
    position: "absolute",
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
    boxShadow: "0 2px 8px rgba(0, 0, 0, 0.2)",
  },
});
