import { useEffect } from "react";
import { Image, StyleSheet, Text, View } from "react-native";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { palette } from "../theme";
import type { PostPhoto } from "../types/imageData";
import { photoSourceUri } from "../utils/imageStorage";

type PhotoReorderGridItemProps = {
  photo: PostPhoto;
  index: number;
  itemWidth: number;
  itemHeight: number;
  numColumns: number;
  itemCount: number;
  isCover: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (filename: string, toIndex: number) => void;
};

export default function PhotoReorderGridItem({
  photo,
  index,
  itemWidth,
  itemHeight,
  numColumns,
  itemCount,
  isCover,
  onDragStart,
  onDragEnd,
  onMove,
}: PhotoReorderGridItemProps) {
  const indexSV = useSharedValue(index);
  const isDragging = useSharedValue(false);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const originIndex = useSharedValue(index);
  const lastTargetIndex = useSharedValue(index);
  const uri = photoSourceUri(photo);

  useEffect(() => {
    indexSV.value = index;
  }, [index, indexSV]);

  const moveTo = (toIndex: number) => {
    onMove(photo.filename, toIndex);
  };

  const pan = Gesture.Pan()
    .activateAfterLongPress(250)
    .onStart(() => {
      isDragging.value = true;
      originIndex.value = indexSV.value;
      lastTargetIndex.value = indexSV.value;
      const col = indexSV.value % numColumns;
      const row = Math.floor(indexSV.value / numColumns);
      translateX.value = col * itemWidth;
      translateY.value = row * itemHeight;
      runOnJS(onDragStart)();
    })
    .onUpdate((e) => {
      const col = originIndex.value % numColumns;
      const row = Math.floor(originIndex.value / numColumns);
      translateX.value = col * itemWidth + e.translationX;
      translateY.value = row * itemHeight + e.translationY;

      const centerX = translateX.value + itemWidth / 2;
      const centerY = translateY.value + itemHeight / 2;
      const targetCol = Math.max(
        0,
        Math.min(numColumns - 1, Math.floor(centerX / itemWidth))
      );
      const targetRow = Math.max(0, Math.floor(centerY / itemHeight));
      const targetIndex = Math.max(
        0,
        Math.min(itemCount - 1, targetRow * numColumns + targetCol)
      );

      if (targetIndex !== lastTargetIndex.value) {
        lastTargetIndex.value = targetIndex;
        runOnJS(moveTo)(targetIndex);
      }
    })
    .onFinalize(() => {
      if (!isDragging.value) return;
      isDragging.value = false;
      const col = indexSV.value % numColumns;
      const row = Math.floor(indexSV.value / numColumns);
      translateX.value = withTiming(col * itemWidth);
      translateY.value = withTiming(row * itemHeight);
      runOnJS(onDragEnd)();
    });

  const animatedStyle = useAnimatedStyle(() => {
    if (isDragging.value) {
      return {
        position: "absolute" as const,
        width: itemWidth,
        height: itemHeight,
        zIndex: 100,
        transform: [
          { translateX: translateX.value },
          { translateY: translateY.value },
          { scale: 1.05 },
        ],
      };
    }

    const col = indexSV.value % numColumns;
    const row = Math.floor(indexSV.value / numColumns);
    return {
      position: "absolute" as const,
      width: itemWidth,
      height: itemHeight,
      zIndex: 1,
      transform: [
        { translateX: withTiming(col * itemWidth) },
        { translateY: withTiming(row * itemHeight) },
        { scale: withTiming(1) },
      ],
    };
  });

  return (
    <GestureDetector gesture={pan}>
      <Animated.View style={animatedStyle}>
        <View style={[styles.tile, { width: itemWidth, height: itemHeight }]}>
          {uri ? (
            <Image source={{ uri }} style={styles.image} />
          ) : (
            <View style={styles.placeholder} />
          )}
          {isCover && (
            <View style={styles.coverBadge}>
              <Text style={styles.coverBadgeText}>Cover</Text>
            </View>
          )}
          <View style={styles.indexBadge}>
            <Text style={styles.indexBadgeText}>{index + 1}</Text>
          </View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  tile: {
    padding: 4,
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
    borderRadius: 8,
  },
  placeholder: {
    width: "100%",
    height: "100%",
    backgroundColor: palette.placeholder,
    borderRadius: 8,
  },
  coverBadge: {
    position: "absolute",
    left: 10,
    bottom: 10,
    backgroundColor: palette.overlay,
    borderRadius: 4,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  coverBadgeText: {
    color: palette.white,
    fontSize: 11,
    fontWeight: "700",
  },
  indexBadge: {
    position: "absolute",
    top: 10,
    right: 10,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: palette.overlay,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  indexBadgeText: {
    color: palette.white,
    fontSize: 11,
    fontWeight: "700",
  },
});
