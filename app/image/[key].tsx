import Icon from "@expo/vector-icons/Ionicons";
import { useFocusEffect, useLocalSearchParams, useRouter } from "expo-router";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import PhotoReorderGrid from "../../components/PhotoReorderGrid";
import PostCarousel from "../../components/PostCarousel";
import { useTheme } from "../../theme";
import { resolvePostAspectRatio } from "../../types/aspectRatio";
import type { ImageData, PostPhoto } from "../../types/imageData";
import { DEFAULT_PROFILE, type Profile } from "../../types/profile";
import {
  getCaptionDisplay,
  updatePostCaption,
} from "../../utils/captionEdits";
import { loadFeed, saveFeed } from "../../utils/feedStorage";
import { deletePostPhotos } from "../../utils/imageStorage";
import { pickAndStorePhotos } from "../../utils/pickImages";
import {
  appendPostPhotos,
  countPinned,
  MAX_PINNED_POSTS,
  removePost,
  togglePostPin,
  updatePostPhotos,
} from "../../utils/postEdits";
import { avatarSourceUri, getProfile } from "../../utils/profileStorage";

export default function ImageDetail() {
  const { key } = useLocalSearchParams<{ key: string }>();
  const postKey = Array.isArray(key) ? key[0] : key;
  const router = useRouter();
  const theme = useTheme();
  const [imageData, setImageData] = useState<ImageData[]>([]);
  const [editCaptionActive, setEditCaptionActive] = useState(false);
  const [captionText, setCaptionText] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [reorderActive, setReorderActive] = useState(false);
  const [draftPhotos, setDraftPhotos] = useState<PostPhoto[]>([]);
  const [carouselKey, setCarouselKey] = useState(0);
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE);

  const aspectRatio = resolvePostAspectRatio(profile);
  const avatarUri = avatarSourceUri(profile);

  useFocusEffect(
    useCallback(() => {
      getProfile().then(setProfile);
    }, [])
  );

  useEffect(() => {
    const load = async () => {
      try {
        setImageData(await loadFeed());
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
    saveFeed(imageData);
  }, [imageData, loaded]);

  const selectedImage = useMemo(
    () => imageData.find((item) => item.key === postKey),
    [imageData, postKey]
  );

  const pinCount = useMemo(() => countPinned(imageData), [imageData]);
  const canReorder = (selectedImage?.photos.length ?? 0) > 1;
  const { text: captionDisplay, isPlaceholder: captionIsPlaceholder } =
    getCaptionDisplay(selectedImage?.caption);

  const saveCaption = () => {
    if (!selectedImage) return;
    setImageData((prev) =>
      updatePostCaption(prev, selectedImage.key, captionText)
    );
    setEditCaptionActive(false);
  };

  const cancelCaptionEdit = () => {
    if (!selectedImage) return;
    setCaptionText(selectedImage.caption);
    setEditCaptionActive(false);
  };

  const startCaptionEdit = () => {
    if (!selectedImage) return;
    setEditCaptionActive(true);
    setCaptionText(selectedImage.caption);
  };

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
    setImageData((prev) =>
      updatePostPhotos(prev, selectedImage.key, draftPhotos)
    );
    setReorderActive(false);
    setDraftPhotos([]);
    setCarouselKey((value) => value + 1);
  };

  const deletePost = async () => {
    if (!selectedImage) return;
    try {
      const next = removePost(imageData, selectedImage.key);
      await deletePostPhotos(selectedImage);
      await saveFeed(next);
      setImageData(next);
      router.back();
    } catch (error) {
      console.error(error);
    }
  };

  const onTogglePin = () => {
    if (!selectedImage) return;
    setImageData((prev) => togglePostPin(prev, selectedImage.key));
  };

  const addPhotos = async () => {
    if (!selectedImage) return;
    try {
      const photos = await pickAndStorePhotos({
        allowsMultipleSelection: true,
      });
      if (!photos) return;

      setImageData((prev) =>
        appendPostPhotos(prev, selectedImage.key, photos)
      );
      setCarouselKey((value) => value + 1);
    } catch (error) {
      console.error(error);
    }
  };

  const openPlannerMenu = () => {
    if (!selectedImage) return;

    const atPinLimit =
      !selectedImage.pinned && pinCount >= MAX_PINNED_POSTS;

    Alert.alert("Post actions", undefined, [
      {
        text: selectedImage.pinned
          ? "Unpin"
          : atPinLimit
            ? "Pin (max 3 reached)"
            : "Pin",
        onPress: atPinLimit ? undefined : onTogglePin,
      },
      { text: "Add photos", onPress: addPhotos },
      ...(canReorder
        ? [{ text: "Reorder photos", onPress: startReorder }]
        : []),
      {
        text: "Delete post",
        style: "destructive" as const,
        onPress: deletePost,
      },
      { text: "Cancel", style: "cancel" as const },
    ]);
  };

  if (loaded && !selectedImage) {
    return (
      <SafeAreaView
        style={[styles.flex, { backgroundColor: theme.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: theme.text, marginBottom: 16 }}>
            Image not found
          </Text>
          <TouchableOpacity onPress={() => router.back()}>
            <Text style={{ color: theme.text, fontWeight: "700" }}>
              Go back
            </Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  if (!selectedImage) {
    return (
      <SafeAreaView
        style={[styles.flex, { backgroundColor: theme.background }]}
      />
    );
  }

  if (reorderActive) {
    return (
      <SafeAreaView
        style={[styles.flex, { backgroundColor: theme.background }]}
      >
        <View style={styles.reorderHeader}>
          <TouchableOpacity onPress={cancelReorder} hitSlop={12}>
            <Text style={{ color: theme.text, fontSize: 16 }}>Cancel</Text>
          </TouchableOpacity>
          <Text
            style={{ color: theme.text, fontSize: 17, fontWeight: "700" }}
          >
            Reorder
          </Text>
          <TouchableOpacity onPress={saveReorder} hitSlop={12}>
            <Text
              style={{
                color: theme.accent,
                fontSize: 16,
                fontWeight: "700",
              }}
            >
              Done
            </Text>
          </TouchableOpacity>
        </View>
        <PhotoReorderGrid photos={draftPhotos} onOrderChange={setDraftPhotos} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.flex, { backgroundColor: theme.background }]}>
      <View style={styles.header}>
        {editCaptionActive ? (
          <>
            <TouchableOpacity
              onPress={cancelCaptionEdit}
              hitSlop={12}
              style={styles.headerSideAction}
            >
              <Text style={{ color: theme.text, fontSize: 16 }}>Cancel</Text>
            </TouchableOpacity>
            <Text
              pointerEvents="none"
              style={[styles.headerTitle, { color: theme.text }]}
            >
              Edit caption
            </Text>
            <TouchableOpacity
              onPress={saveCaption}
              hitSlop={12}
              style={[styles.headerSideAction, styles.headerSideActionEnd]}
            >
              <Text
                style={{
                  color: theme.accent,
                  fontSize: 16,
                  fontWeight: "700",
                }}
              >
                Save
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <>
            <TouchableOpacity
              onPress={() => router.back()}
              hitSlop={12}
              style={styles.backButton}
            >
              <Icon name="chevron-back" size={28} color={theme.text} />
            </TouchableOpacity>
            {avatarUri ? (
              <Image source={{ uri: avatarUri }} style={styles.avatar} />
            ) : (
              <View
                style={[styles.avatar, { backgroundColor: theme.accent }]}
              />
            )}
            <Text
              style={[styles.handle, { color: theme.text }]}
              numberOfLines={1}
            >
              {profile.handle}
            </Text>
            <TouchableOpacity
              onPress={openPlannerMenu}
              hitSlop={12}
              style={styles.menuButton}
              accessibilityLabel="Post actions"
            >
              <Icon name="ellipsis-horizontal" size={22} color={theme.text} />
            </TouchableOpacity>
          </>
        )}
      </View>

      {editCaptionActive ? (
        <TextInput
          placeholder="add your caption here..."
          placeholderTextColor={theme.muted}
          value={captionText}
          onChangeText={setCaptionText}
          multiline
          autoFocus
          blurOnSubmit={false}
          style={[styles.captionInput, { color: theme.text }]}
        />
      ) : (
        <ScrollView
          style={styles.flex}
          keyboardShouldPersistTaps="always"
          contentContainerStyle={styles.scrollContent}
        >
          <PostCarousel
            key={carouselKey}
            photos={selectedImage.photos}
            aspectRatio={aspectRatio}
          />

          {/* Decorative Instagram-style chrome — not interactive */}
          <View style={styles.actionsRow} pointerEvents="none">
            <View style={styles.actionsLeft}>
              <Icon name="heart" size={26} color={theme.like} />
              <Icon name="chatbubble-outline" size={24} color={theme.text} />
              <Icon name="repeat-outline" size={26} color={theme.text} />
              <Icon name="paper-plane-outline" size={24} color={theme.text} />
            </View>
            <Icon name="bookmark-outline" size={24} color={theme.text} />
          </View>

          <View style={styles.likedByRow}>
            <View style={styles.likedByAvatars}>
              {theme.likedByAvatars.map((color, index) => (
                <View
                  key={color}
                  style={[
                    styles.likedByAvatar,
                    {
                      backgroundColor: color,
                      borderColor: theme.background,
                      marginLeft: index === 0 ? 0 : -8,
                      zIndex: theme.likedByAvatars.length - index,
                    },
                  ]}
                />
              ))}
            </View>
            <Text style={[styles.likedByText, { color: theme.text }]}>
              Liked by <Text style={styles.likedByBold}>bubsyapp</Text> and
              others
            </Text>
          </View>

          <TouchableOpacity
            onPress={startCaptionEdit}
            activeOpacity={0.7}
            style={styles.captionRow}
          >
            <Text style={[styles.captionText, { color: theme.text }]}>
              <Text style={styles.handle}>{profile.handle}</Text>
              {"  "}
              <Text
                style={
                  captionIsPlaceholder ? { color: theme.muted } : undefined
                }
              >
                {captionDisplay}
              </Text>
            </Text>
          </TouchableOpacity>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 8,
    paddingVertical: 10,
    gap: 10,
    minHeight: 48,
  },
  headerTitle: {
    position: "absolute",
    left: 0,
    right: 0,
    textAlign: "center",
    fontSize: 17,
    fontWeight: "700",
  },
  headerSideAction: {
    zIndex: 1,
    minWidth: 64,
  },
  headerSideActionEnd: {
    marginLeft: "auto",
    alignItems: "flex-end",
  },
  backButton: {
    marginRight: -4,
  },
  avatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  handle: {
    fontSize: 14,
    fontWeight: "700",
    flexShrink: 1,
  },
  menuButton: {
    marginLeft: "auto",
    paddingHorizontal: 8,
  },
  reorderHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 48,
  },
  scrollContent: {
    paddingBottom: 24,
  },
  actionsRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 14,
    paddingTop: 10,
    paddingBottom: 12,
  },
  actionsLeft: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  likedByRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    gap: 10,
    marginBottom: 10,
  },
  likedByAvatars: {
    flexDirection: "row",
    alignItems: "center",
  },
  likedByAvatar: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
  },
  likedByText: {
    fontSize: 14,
    flexShrink: 1,
  },
  likedByBold: {
    fontWeight: "700",
  },
  captionRow: {
    paddingHorizontal: 14,
  },
  captionText: {
    fontSize: 14,
    lineHeight: 20,
  },
  captionInput: {
    flex: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
    textAlignVertical: "top",
    fontSize: 14,
  },
});
