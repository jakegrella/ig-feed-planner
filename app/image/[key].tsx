import AsyncStorage from "@react-native-async-storage/async-storage";
import Icon from "@expo/vector-icons/Ionicons";
import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PhotoReorderGrid from "../../components/PhotoReorderGrid";
import PostCarousel from "../../components/PostCarousel";
import type { ImageData, PostPhoto } from "../../types/imageData";
import { deletePostPhotos, storeImage } from "../../utils/imageStorage";
import { migrateImageData } from "../../utils/migrateImageData";

export default function ImageDetail() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const [imageData, setImageData] = useState<ImageData[]>([]);
  const [editCaptionActive, setEditCaptionActive] = useState(false);
  const [captionText, setCaptionText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [reorderActive, setReorderActive] = useState(false);
  const [draftPhotos, setDraftPhotos] = useState<PostPhoto[]>([]);
  const [carouselKey, setCarouselKey] = useState(0);

  useEffect(() => {
    const load = async () => {
      try {
        const jsonValue = await AsyncStorage.getItem("imageData");
        if (jsonValue != null) {
          setImageData(await migrateImageData(JSON.parse(jsonValue)));
        }
      } catch (error) {
        console.error(error);
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, []);

  useEffect(() => {
    if (!loaded) return;
    const persist = async () => {
      try {
        await AsyncStorage.setItem("imageData", JSON.stringify(imageData));
      } catch (error) {
        console.error(error);
      }
    };
    persist();
  }, [imageData, loaded]);

  const selectedImage = useMemo(
    () => imageData.find((item) => item.key === key),
    [imageData, key]
  );

  const pinCount = useMemo(
    () => imageData.reduce((count, item) => (item.pinned ? count + 1 : count), 0),
    [imageData]
  );

  const iconColor = colorScheme === "light" ? "#000000" : "#ffffff";
  const canReorder = (selectedImage?.photos.length ?? 0) > 1;

  const startReorder = () => {
    if (!selectedImage || !canReorder) return;
    setDraftPhotos([...selectedImage.photos]);
    setReorderActive(true);
    setEditCaptionActive(false);
  };

  const cancelReorder = () => {
    setReorderActive(false);
    setDraftPhotos([]);
  };

  const saveReorder = () => {
    if (!selectedImage) return;
    const copyImageData = [...imageData];
    const selectedImageIndex = copyImageData.findIndex(
      (i) => i.key === selectedImage.key
    );
    copyImageData[selectedImageIndex] = {
      ...copyImageData[selectedImageIndex],
      photos: draftPhotos,
    };
    setImageData(copyImageData);
    setReorderActive(false);
    setDraftPhotos([]);
    setCarouselKey((value) => value + 1);
  };

  if (loaded && !selectedImage) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text style={{ color: iconColor, marginBottom: 16 }}>
          Image not found
        </Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={{ color: iconColor, fontWeight: "700" }}>Go back</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  if (!selectedImage) {
    return (
      <SafeAreaView
        style={{
          flex: 1,
          backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
        }}
      />
    );
  }

  return (
    <SafeAreaView
      style={{
        flex: 1,
        backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
      }}
    >
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
          paddingHorizontal: 16,
          paddingVertical: 8,
          minHeight: 48,
        }}
      >
        {reorderActive ? (
          <>
            <TouchableOpacity onPress={cancelReorder} hitSlop={12}>
              <Text style={{ color: iconColor, fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
            <Text
              style={{
                color: iconColor,
                fontSize: 17,
                fontWeight: "700",
              }}
            >
              Reorder
            </Text>
            <TouchableOpacity onPress={saveReorder} hitSlop={12}>
              <Text
                style={{
                  color: "#3B6EF5",
                  fontSize: 16,
                  fontWeight: "700",
                }}
              >
                Done
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <Icon
            name="chevron-back"
            size={32}
            color={iconColor}
            onPress={() => router.back()}
          />
        )}
      </View>

      {reorderActive ? (
        <PhotoReorderGrid photos={draftPhotos} onOrderChange={setDraftPhotos} />
      ) : (
        <PostCarousel key={carouselKey} photos={selectedImage.photos} />
      )}

      {!reorderActive && (
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
        >
          {editCaptionActive && (
            <View>
              <TextInput
                placeholder="Add a caption..."
                value={captionText}
                onChangeText={setCaptionText}
                multiline
                style={{
                  color: colorScheme === "light" ? "black" : "white",
                  padding: 8,
                  height: 200,
                }}
              />
              <View style={{ display: "flex", flexDirection: "row" }}>
                <TouchableOpacity
                  style={{
                    width: "25%",
                    backgroundColor: "#FF7083",
                    padding: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onPress={() => {
                    setCaptionText(selectedImage.caption);
                    setEditCaptionActive(false);
                  }}
                >
                  <Text style={{ fontSize: 20, fontWeight: 700 }}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={{
                    width: "75%",
                    backgroundColor: "#CFF27E",
                    padding: 8,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                  onPress={() => {
                    const copyImageData = [...imageData];
                    const selectedImageIndex = copyImageData.findIndex(
                      (i) => i.key === selectedImage.key
                    );
                    copyImageData[selectedImageIndex].caption = captionText;
                    setImageData(copyImageData);
                    setCaptionText(copyImageData[selectedImageIndex].caption);
                    setEditCaptionActive(false);
                  }}
                >
                  <Text style={{ fontSize: 20, fontWeight: 700 }}>Save</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}

          <View
            style={{
              backgroundColor: colorScheme === "light" ? "#ffffff" : "#000000",
              boxShadow: "0 -1px 4px rgba(0, 0, 0, 0.05)",
              display: "flex",
              flexDirection: "row",
              justifyContent: "flex-start",
              gap: 50,
              paddingVertical: 10,
              paddingHorizontal: 20,
            }}
          >
            <Icon
              name="trash-outline"
              size={32}
              disabled={editCaptionActive}
              color={editCaptionActive ? "#b0b3bf" : iconColor}
              onPress={async () => {
                try {
                  const filteredImageData = imageData.filter(
                    (i) => i.key !== selectedImage.key
                  );
                  await deletePostPhotos(selectedImage);
                  await AsyncStorage.setItem(
                    "imageData",
                    JSON.stringify(filteredImageData)
                  );
                  setImageData(filteredImageData);
                  router.back();
                } catch (error) {
                  console.error(error);
                }
              }}
            />
            <Icon
              name={selectedImage.pinned ? "pin" : "pin-outline"}
              size={32}
              color={
                !selectedImage.pinned && pinCount === 3 ? "#b0b3bf" : iconColor
              }
              disabled={!selectedImage.pinned && pinCount === 3}
              onPress={() => {
                try {
                  const copyImageData = [...imageData];
                  const selectedImageIndex = copyImageData.findIndex(
                    (i) => i.key === selectedImage.key
                  );
                  copyImageData[selectedImageIndex].pinned =
                    !selectedImage.pinned;
                  copyImageData[selectedImageIndex].disabledDrag =
                    !selectedImage.disabledDrag;
                  copyImageData[selectedImageIndex].disabledReSorted =
                    !selectedImage.disabledReSorted;

                  copyImageData.sort(
                    (x, y) =>
                      (y.pinned === true ? 1 : 0) - (x.pinned === true ? 1 : 0)
                  );
                  setImageData(copyImageData);
                } catch (error) {
                  console.error(error);
                }
              }}
            />
            <Icon
              name={
                editCaptionActive
                  ? "chatbubble-ellipses"
                  : "chatbubble-ellipses-outline"
              }
              disabled={editCaptionActive}
              size={32}
              color={iconColor}
              onPress={() => {
                if (!editCaptionActive) {
                  setEditCaptionActive(true);
                  setCaptionText(selectedImage.caption);
                }
              }}
            />
            {canReorder && (
              <Icon
                name="reorder-three"
                size={32}
                disabled={editCaptionActive}
                color={editCaptionActive ? "#b0b3bf" : iconColor}
                onPress={startReorder}
              />
            )}
            <Icon
              name="add"
              size={32}
              disabled={editCaptionActive}
              color={editCaptionActive ? "#b0b3bf" : iconColor}
              onPress={async () => {
                if (editCaptionActive) return;
                try {
                  const result = await ImagePicker.launchImageLibraryAsync({
                    mediaTypes: ["images"],
                    allowsMultipleSelection: true,
                  });

                  if (result.canceled || result.assets.length === 0) return;

                  const newPhotos: PostPhoto[] = await Promise.all(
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

                  const copyImageData = [...imageData];
                  const selectedImageIndex = copyImageData.findIndex(
                    (i) => i.key === selectedImage.key
                  );
                  copyImageData[selectedImageIndex] = {
                    ...copyImageData[selectedImageIndex],
                    photos: [
                      ...copyImageData[selectedImageIndex].photos,
                      ...newPhotos,
                    ],
                  };
                  setImageData(copyImageData);
                  setCarouselKey((value) => value + 1);
                } catch (error) {
                  console.error(error);
                }
              }}
            />
          </View>
        </KeyboardAvoidingView>
      )}
    </SafeAreaView>
  );
}
