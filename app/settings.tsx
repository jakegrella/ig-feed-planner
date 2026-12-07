import Icon from "@expo/vector-icons/Ionicons";
import * as Crypto from "expo-crypto";
import * as FileSystem from "expo-file-system/legacy";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  useColorScheme,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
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
  const [avatarSession, setAvatarSession] = useState<AvatarEditSession>(
    startAvatarEditSession({})
  );
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      const profile = await getProfile();
      setHandle(profile.handle);
      setDisplayName(profile.displayName);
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
                <TouchableOpacity onPress={onRemoveAvatar} activeOpacity={0.7}>
                  <Text style={[styles.removePhotoText, { color: mutedColor }]}>
                    Remove photo
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <Text style={[styles.label, { color: mutedColor }]}>Handle</Text>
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

            <Text style={[styles.label, { color: mutedColor }]}>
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
  avatarSection: {
    alignItems: "center",
    marginBottom: 16,
    gap: 10,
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
    fontSize: 15,
    fontWeight: "600",
  },
  removePhotoText: {
    fontSize: 13,
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    marginTop: 8,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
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
