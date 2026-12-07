import Icon from "@expo/vector-icons/Ionicons";
import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import Constants from "expo-constants";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import {
  DEFAULT_CUSTOM_ASPECT_HEIGHT,
  DEFAULT_CUSTOM_ASPECT_WIDTH,
  POST_ASPECT_RATIO_OPTIONS,
  type PostAspectRatioId,
} from "../types/aspectRatio";
import { DEFAULT_PROFILE } from "../types/profile";
import {
  draftRemoveAvatar,
  draftSetAvatar,
  filesToDeleteOnDiscard,
  filesToDeleteOnSave,
  profileAvatarFromDraft,
  startAvatarEditSession,
  type AvatarEditSession,
} from "../utils/avatarEdits";
import { storeImage } from "../utils/imageStorage";
import {
  avatarSourceUri,
  clearAvatarFile,
  getProfile,
  saveProfile,
} from "../utils/profileStorage";

export default function Settings() {
  const router = useRouter();
  const colorScheme = useColorScheme();
  const isLight = colorScheme === "light";
  const textColor = isLight ? "#000000" : "#ffffff";
  const borderColor = isLight ? "#e0e0e0" : "#333333";
  const mutedColor = isLight ? "#666666" : "#aaaaaa";
  const backgroundColor = isLight ? "#ffffff" : "#000000";

  const [handle, setHandle] = useState(DEFAULT_PROFILE.handle);
  const [displayName, setDisplayName] = useState(DEFAULT_PROFILE.displayName);
  const [postAspectRatio, setPostAspectRatio] = useState<PostAspectRatioId>(
    DEFAULT_PROFILE.postAspectRatio
  );
  const [customWidthText, setCustomWidthText] = useState(
    String(DEFAULT_CUSTOM_ASPECT_WIDTH)
  );
  const [customHeightText, setCustomHeightText] = useState(
    String(DEFAULT_CUSTOM_ASPECT_HEIGHT)
  );
  const [developerMode, setDeveloperMode] = useState(
    DEFAULT_PROFILE.developerMode
  );
  const [avatarSession, setAvatarSession] = useState<AvatarEditSession>(
    startAvatarEditSession({})
  );
  const [loaded, setLoaded] = useState(false);
  const appVersion = Constants.expoConfig?.version ?? "unknown";

  useEffect(() => {
    const load = async () => {
      const profile = await getProfile();
      setHandle(profile.handle);
      setDisplayName(profile.displayName);
      setPostAspectRatio(profile.postAspectRatio);
      setCustomWidthText(String(profile.customAspectWidth));
      setCustomHeightText(String(profile.customAspectHeight));
      setDeveloperMode(profile.developerMode);
      setAvatarSession(
        startAvatarEditSession({
          avatarFilename: profile.avatarFilename,
          avatarUri: profile.avatarUri,
        })
      );
      setLoaded(true);
    };
    load();
  }, []);

  const parsedCustomWidth = Number(customWidthText);
  const parsedCustomHeight = Number(customHeightText);
  const customAspectWidth =
    Number.isFinite(parsedCustomWidth) && parsedCustomWidth > 0
      ? parsedCustomWidth
      : DEFAULT_CUSTOM_ASPECT_WIDTH;
  const customAspectHeight =
    Number.isFinite(parsedCustomHeight) && parsedCustomHeight > 0
      ? parsedCustomHeight
      : DEFAULT_CUSTOM_ASPECT_HEIGHT;
  const customPreviewRatio = customAspectWidth / customAspectHeight;

  const draftAvatar = profileAvatarFromDraft(avatarSession);
  const previewUri = avatarSourceUri(draftAvatar);

  const deleteFiles = async (filenames: string[]) => {
    await Promise.all(filenames.map((filename) => clearAvatarFile(filename)));
  };

  const onPickAvatar = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["images"],
        allowsMultipleSelection: false,
        aspect: [1, 1],
        quality: 0.9,
      });

      if (result.canceled || !result.assets[0]) return;

      const asset = result.assets[0];
      const id = Crypto.randomUUID();
      const filename = `avatar-${id}.jpg`;
      const newUri = FileSystem.documentDirectory
        ? `${FileSystem.documentDirectory}images/${filename}`
        : asset.uri;

      if (FileSystem.documentDirectory) {
        await storeImage(asset.uri, newUri);
        setAvatarSession((session) =>
          draftSetAvatar(session, {
            avatarFilename: filename,
            avatarUri: undefined,
            stagedFilename: filename,
          })
        );
      } else {
        setAvatarSession((session) =>
          draftSetAvatar(session, {
            avatarFilename: undefined,
            avatarUri: asset.uri,
          })
        );
      }
    } catch (error) {
      console.error("error picking avatar", error);
    }
  };

  const onRemoveAvatar = () => {
    setAvatarSession((session) => draftRemoveAvatar(session));
  };

  const onDiscard = async () => {
    await deleteFiles(filesToDeleteOnDiscard(avatarSession));
    router.back();
  };

  const onSave = async () => {
    const avatarFields = profileAvatarFromDraft(avatarSession);
    await deleteFiles(filesToDeleteOnSave(avatarSession));
    await saveProfile({
      handle: handle.trim() || DEFAULT_PROFILE.handle,
      displayName: displayName.trim() || DEFAULT_PROFILE.displayName,
      postAspectRatio,
      customAspectWidth,
      customAspectHeight,
      developerMode,
      ...avatarFields,
    });
    router.back();
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.flex}
      >
        <View style={styles.header}>
          <Icon
            name="chevron-back"
            size={32}
            color={textColor}
            onPress={onDiscard}
          />
          <Text style={[styles.headerTitle, { color: textColor }]}>
            Settings
          </Text>
          <View style={styles.headerSpacer} />
        </View>

        {loaded && (
          <View style={styles.form}>
            <View style={styles.profileRow}>
              <View style={styles.avatarSection}>
                <TouchableOpacity
                  onPress={onPickAvatar}
                  activeOpacity={0.8}
                  accessibilityLabel="Change profile photo"
                >
                  {previewUri ? (
                    <Image source={{ uri: previewUri }} style={styles.avatar} />
                  ) : (
                    <View style={[styles.avatar, styles.avatarPlaceholder]} />
                  )}
                  <View style={styles.avatarBadge}>
                    <Icon name="camera" size={14} color="#ffffff" />
                  </View>
                </TouchableOpacity>
                <TouchableOpacity onPress={onPickAvatar} activeOpacity={0.7}>
                  <Text style={styles.changePhotoText}>Change photo</Text>
                </TouchableOpacity>
                {!!previewUri && (
                  <TouchableOpacity
                    onPress={onRemoveAvatar}
                    activeOpacity={0.7}
                  >
                    <Text
                      style={[styles.removePhotoText, { color: mutedColor }]}
                    >
                      Remove photo
                    </Text>
                  </TouchableOpacity>
                )}
              </View>

              <View style={styles.nameGroup}>
                <Text style={[styles.groupLabel, { color: mutedColor }]}>
                  Handle
                </Text>
                <TextInput
                  value={handle}
                  onChangeText={setHandle}
                  autoCapitalize="none"
                  autoCorrect={false}
                  placeholder={DEFAULT_PROFILE.handle}
                  placeholderTextColor={mutedColor}
                  style={[
                    styles.input,
                    { color: textColor, borderColor, backgroundColor },
                  ]}
                />

                <Text style={[styles.groupLabel, { color: mutedColor }]}>
                  Display Name
                </Text>
                <TextInput
                  value={displayName}
                  onChangeText={setDisplayName}
                  placeholder={DEFAULT_PROFILE.displayName}
                  placeholderTextColor={mutedColor}
                  style={[
                    styles.input,
                    { color: textColor, borderColor, backgroundColor },
                  ]}
                />
              </View>
            </View>

            <Text style={[styles.label, { color: mutedColor }]}>
              Post aspect ratio
            </Text>
            <Text style={[styles.helperText, { color: mutedColor }]}>
              Applies to all posts in the grid. 3:4 is Instagram’s current
              default.
            </Text>
            <View style={styles.aspectRow}>
              {POST_ASPECT_RATIO_OPTIONS.map((option) => {
                const selected = option.id === postAspectRatio;
                const previewRatio =
                  option.id === "custom"
                    ? customPreviewRatio
                    : option.ratio ?? 1;
                return (
                  <TouchableOpacity
                    key={option.id}
                    onPress={() => setPostAspectRatio(option.id)}
                    activeOpacity={0.8}
                    style={[
                      styles.aspectOption,
                      {
                        borderColor: selected ? "#3B6EF5" : borderColor,
                        backgroundColor: selected
                          ? isLight
                            ? "#eef3ff"
                            : "#122039"
                          : backgroundColor,
                      },
                    ]}
                    accessibilityRole="button"
                    accessibilityState={{ selected }}
                    accessibilityLabel={`Aspect ratio ${option.label}`}
                  >
                    <View
                      style={[
                        styles.aspectPreview,
                        {
                          aspectRatio: previewRatio,
                          borderColor: selected ? "#3B6EF5" : mutedColor,
                        },
                      ]}
                    />
                    <Text
                      style={[
                        styles.aspectLabel,
                        { color: selected ? "#3B6EF5" : textColor },
                      ]}
                    >
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {postAspectRatio === "custom" && (
              <View style={styles.customAspectRow}>
                <View style={styles.customAspectField}>
                  <Text style={[styles.helperText, { color: mutedColor }]}>
                    Width
                  </Text>
                  <TextInput
                    value={customWidthText}
                    onChangeText={setCustomWidthText}
                    keyboardType="decimal-pad"
                    placeholder={String(DEFAULT_CUSTOM_ASPECT_WIDTH)}
                    placeholderTextColor={mutedColor}
                    style={[
                      styles.input,
                      { color: textColor, borderColor, backgroundColor },
                    ]}
                  />
                </View>
                <Text style={[styles.customAspectColon, { color: mutedColor }]}>
                  :
                </Text>
                <View style={styles.customAspectField}>
                  <Text style={[styles.helperText, { color: mutedColor }]}>
                    Height
                  </Text>
                  <TextInput
                    value={customHeightText}
                    onChangeText={setCustomHeightText}
                    keyboardType="decimal-pad"
                    placeholder={String(DEFAULT_CUSTOM_ASPECT_HEIGHT)}
                    placeholderTextColor={mutedColor}
                    style={[
                      styles.input,
                      { color: textColor, borderColor, backgroundColor },
                    ]}
                  />
                </View>
              </View>
            )}

            <View style={styles.developerRow}>
              <View style={styles.developerCopy}>
                <Text style={[styles.groupLabel, { color: textColor }]}>
                  Developer mode
                </Text>
                <Text style={[styles.helperText, { color: mutedColor }]}>
                  Shows debug borders, tools, and the app version
                </Text>
              </View>
              <Switch
                value={developerMode}
                onValueChange={setDeveloperMode}
                trackColor={{ false: borderColor, true: "#3B6EF5" }}
                thumbColor="#ffffff"
              />
            </View>
            {developerMode && (
              <Text style={[styles.versionText, { color: mutedColor }]}>
                Version {appVersion}
              </Text>
            )}

            <TouchableOpacity
              style={styles.saveButton}
              onPress={onSave}
              activeOpacity={0.8}
            >
              <Text style={styles.saveButtonText}>Save</Text>
            </TouchableOpacity>
          </View>
        )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  headerTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 18,
    fontWeight: "700",
  },
  headerSpacer: {
    width: 32,
  },
  form: {
    paddingHorizontal: 16,
    paddingTop: 24,
    gap: 8,
  },
  profileRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 16,
    marginBottom: 8,
  },
  nameGroup: {
    flex: 1,
    gap: 6,
  },
  groupLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  avatarSection: {
    width: 104,
    alignItems: "center",
    gap: 8,
    paddingTop: 18,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
  },
  avatarPlaceholder: {
    backgroundColor: "#3B6EF5",
  },
  avatarBadge: {
    position: "absolute",
    right: 2,
    bottom: 2,
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: "#3B6EF5",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: "#ffffff",
  },
  changePhotoText: {
    color: "#3B6EF5",
    fontSize: 13,
    fontWeight: "600",
    textAlign: "center",
  },
  removePhotoText: {
    fontSize: 12,
    textAlign: "center",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 8,
  },
  helperText: {
    fontSize: 12,
    marginTop: -2,
    marginBottom: 4,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  aspectRow: {
    flexDirection: "row",
    gap: 8,
  },
  aspectOption: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 6,
    alignItems: "center",
    gap: 8,
  },
  aspectPreview: {
    width: "55%",
    borderWidth: 1.5,
    borderRadius: 3,
    backgroundColor: "transparent",
  },
  aspectLabel: {
    fontSize: 13,
    fontWeight: "600",
  },
  customAspectRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    gap: 8,
    marginTop: 4,
  },
  customAspectField: {
    flex: 1,
    gap: 4,
  },
  customAspectColon: {
    fontSize: 20,
    fontWeight: "600",
    paddingBottom: 12,
  },
  developerRow: {
    marginTop: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 16,
  },
  developerCopy: {
    flex: 1,
    gap: 2,
  },
  versionText: {
    fontSize: 12,
    marginTop: 4,
  },
  saveButton: {
    marginTop: 24,
    backgroundColor: "#3B6EF5",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
  },
  saveButtonText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
  },
});
