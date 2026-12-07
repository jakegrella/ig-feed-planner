import {
  Button,
  Dimensions,
  Text,
  useColorScheme,
  View,
} from "react-native";
import Icon from "@expo/vector-icons/Ionicons";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import Constants from "expo-constants";
import React, { useCallback, useEffect, useRef, useState } from "react";
import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import { useFocusEffect, useRouter } from "expo-router";
import { ScrollView } from "react-native-gesture-handler";
import clearCache from "../utils/clearCache";
import deleteAllContent from "../utils/deleteAllContent";
import ProfileHeader from "../components/ProfileHeader";
import SortableGrid from "../components/SortableGrid";
import { SafeAreaView } from "react-native-safe-area-context";
import { resolvePostAspectRatio } from "../types/aspectRatio";
import type { ImageData, PostPhoto } from "../types/imageData";
import { storeImage } from "../utils/imageStorage";
import { migrateImageData } from "../utils/migrateImageData";
import { getProfile } from "../utils/profileStorage";

const getDirectoryContents = async () => {
  try {
    const dirContents = await FileSystem.readDirectoryAsync(
      FileSystem.documentDirectory + "images"
    );
    console.log(".../documents/images contents:", dirContents);
    return dirContents;
  } catch (error) {
    console.error("error fetching directory contents", error);
  }
};

export default function Index() {
  const colorScheme = useColorScheme();
  const router = useRouter();
  const tileWidth = Dimensions.get("window").width / 3;
  const [aspectRatio, setAspectRatio] = useState(
    resolvePostAspectRatio({})
  );
  const tileHeight = tileWidth / aspectRatio;
  const [imageData, setImageData] = useState<ImageData[]>([]);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [developerMode, setDeveloperMode] = useState(false);
  const hasLoadedRef = useRef(false);
  const appVersion = Constants.expoConfig?.version ?? "unknown";

  const loadImageData = useCallback(async () => {
    try {
      const jsonValue = await AsyncStorage.getItem("imageData");
      if (jsonValue != null) {
        const data = await migrateImageData(JSON.parse(jsonValue));
        setImageData(data);
      } else {
        setImageData([]);
      }
      hasLoadedRef.current = true;
    } catch (error) {
      console.error(error);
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

    const setAsyncStorage = async () => {
      try {
        await AsyncStorage.setItem("imageData", JSON.stringify(imageData));
      } catch (error) {
        console.error(error);
      }
    };
    setAsyncStorage();
  }, [imageData]);

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
        borderWidth: developerMode ? 2 : 0,
        borderColor: developerMode ? "red" : "transparent",
      }}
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
        <View
          style={{
            height: 60,
            backgroundColor: colorScheme === "light" ? "#ebebeb" : "#141414",
            padding: 10,
            display: "flex",
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            paddingHorizontal: 20,
          }}
        >
          <Button
            onPress={async () => {
              await clearCache();
              await deleteAllContent();
            }}
            title="clr"
          />
          <Text
            style={{
              color: colorScheme === "light" ? "#666666" : "#aaaaaa",
              fontSize: 12,
              fontWeight: "600",
            }}
          >
            v{appVersion}
          </Text>
          <Button
            onPress={async () => {
              await getDirectoryContents();
            }}
            title="log"
          />
        </View>
      )}
      <View
        style={{
          backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
          boxShadow: "0 -1px 4px rgba(0, 0, 0, 0.05)",
          display: "flex",
          flexDirection: "row",
          justifyContent: "flex-end",
          paddingVertical: 10,
          paddingHorizontal: 20,
        }}
      >
        <Icon
          name="add"
          size={32}
          color={colorScheme === "light" ? "#000000" : "#ffffff"}
          onPress={async () => {
            try {
              const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ["images"],
                allowsMultipleSelection: true,
              });

              if (result.canceled || result.assets.length === 0) return;

              const photos: PostPhoto[] = await Promise.all(
                result.assets.map(async (asset) => {
                  const id = Crypto.randomUUID();
                  const filename = `${id}-${
                    asset.fileName || asset.mimeType || ".jpg"
                  }`;
                  const newUri = FileSystem.documentDirectory
                    ? `${FileSystem.documentDirectory}images/${filename}`
                    : asset.uri;
                  try {
                    await storeImage(asset.uri, newUri);
                  } catch (error) {
                    console.error(error);
                  }

                  return FileSystem.documentDirectory
                    ? { filename }
                    : { filename, uri: newUri };
                })
              );

              const newPost: ImageData = {
                key: Crypto.randomUUID(),
                photos,
                caption: "",
                pinned: false,
                disabledDrag: false,
                disabledReSorted: false,
              };

              const existingImageData = await AsyncStorage.getItem("imageData");
              let combinedImageData = [newPost];

              if (existingImageData) {
                const parsedExistingImageData = await migrateImageData(
                  JSON.parse(existingImageData)
                );
                const pinnedImages = parsedExistingImageData.filter(
                  (i) => i.pinned
                );
                const unpinnedImages = parsedExistingImageData.filter(
                  (i) => !i.pinned
                );

                combinedImageData = [
                  ...pinnedImages,
                  newPost,
                  ...unpinnedImages,
                ];
              }

              setImageData(combinedImageData);
            } catch (error) {
              console.error(error);
            }
          }}
        />
      </View>
    </SafeAreaView>
  );
}
