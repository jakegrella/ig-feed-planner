import { Image, View } from "react-native";
import Icon from "@expo/vector-icons/Ionicons";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import Animated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from "react-native-reanimated";
import { useEffect } from "react";
import { useTheme } from "../theme";
import type { ImageData } from "../types/imageData";
import { shouldShowCarouselBadge } from "../utils/gridBadges";
import { coverPhotoUri } from "../utils/imageStorage";

type SortableGridItemProps = {
  item: ImageData;
  index: number;
  itemWidth: number;
  itemHeight: number;
  numColumns: number;
  itemCount: number;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (key: string, toIndex: number) => void;
  onItemPress: (item: ImageData) => void;
};

export default function SortableGridItem({
  item,
  index,
  itemWidth,
  itemHeight,
  numColumns,
  itemCount,
  onDragStart,
  onDragEnd,
  onMove,
  onItemPress,
}: SortableGridItemProps) {
  const theme = useTheme();
  const indexSV = useSharedValue(index);
  const isDragging = useSharedValue(false);
  const translateX = useSharedValue(0);
  const translateY = useSharedValue(0);
  const originIndex = useSharedValue(index);
  const lastTargetIndex = useSharedValue(index);
  const coverUri = coverPhotoUri(item);
  const showCarouselBadge = shouldShowCarouselBadge(item);

  useEffect(() => {
    indexSV.value = index;
  }, [index, indexSV]);

  const moveTo = (toIndex: number) => {
    onMove(item.key, toIndex);
  };

  const handlePress = () => {
    onItemPress(item);
  };

  const pan = Gesture.Pan()
    .activateAfterLongPress(250)
    .enabled(!item.disabledDrag)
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

  const tap = Gesture.Tap().onEnd(() => {
    runOnJS(handlePress)();
  });

  const gesture = Gesture.Exclusive(pan, tap);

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
    <GestureDetector gesture={gesture}>
      <Animated.View style={animatedStyle}>
        <View
          style={{
            width: itemWidth,
            height: itemHeight,
            borderWidth: 1,
            borderColor: theme.background,
          }}
        >
          {!!item.pinned && (
            <Icon
              name="pin"
              size={32}
              color={theme.onOverlay}
              style={{
                position: "absolute",
                top: 6,
                right: 0,
                zIndex: 2,
              }}
            />
          )}
          {showCarouselBadge && (
            <Icon
              name="copy"
              size={16}
              color={theme.onOverlay}
              style={{
                position: "absolute",
                top: 8,
                right: 8,
                zIndex: 2,
              }}
            />
          )}
          {coverUri ? (
            <Image
              style={{
                width: "100%",
                height: "100%",
                resizeMode: "cover",
              }}
              source={{ uri: coverUri }}
            />
          ) : (
            <View
              style={{
                width: "100%",
                height: "100%",
                backgroundColor: theme.placeholder,
              }}
            />
          )}
        </View>
      </Animated.View>
    </GestureDetector>
  );
}
