import * as FileSystem from "expo-file-system/legacy";
import { clearFeed } from "./feedStorage";

/** Dev helper: removes the saved feed and on-disk images. */
export default async function deleteAllContent() {
  try {
    await clearFeed();
    if (FileSystem.documentDirectory) {
      await FileSystem.deleteAsync(`${FileSystem.documentDirectory}images`, {
        idempotent: true,
      });
    }
    console.log("data successfully deleted");
  } catch (error) {
    console.error("error deleting data", error);
  }
}
