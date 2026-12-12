import { useState } from "react";
import {
  Dimensions,
  FlatList,
  Image,
  NativeScrollEvent,
  NativeSyntheticEvent,
  StyleSheet,
  View,
} from "react-native";
import { palette } from "../theme";
import type { PostPhoto } from "../types/imageData";
import { photoSourceUri } from "../utils/imageStorage";

type PostCarouselProps = {
  photos: PostPhoto[];
  aspectRatio: number;
  scrollEnabled?: boolean;
};

export default function PostCarousel({
  photos,
  aspectRatio,
  scrollEnabled = true,
}: PostCarouselProps) {
  const width = Dimensions.get("window").width;
  const height = width / aspectRatio;
  const [index, setIndex] = useState(0);

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setIndex(nextIndex);
  };

  if (photos.length === 0) {
    return <View style={{ width, height, backgroundColor: palette.placeholder }} />;
  }

  return (
    <View>
      {photos.length === 1 ? (
        <View style={{ width, height, overflow: "hidden" }}>
          <Image
            style={styles.image}
            source={{ uri: photoSourceUri(photos[0]) }}
          />
        </View>
      ) : (
        <FlatList
          data={photos}
          keyExtractor={(item, i) => `${item.filename}-${i}`}
          horizontal
          pagingEnabled
          scrollEnabled={scrollEnabled}
          showsHorizontalScrollIndicator={false}
          keyboardShouldPersistTaps="always"
          onMomentumScrollEnd={onMomentumScrollEnd}
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          style={{ width, height }}
          renderItem={({ item }) => (
            <View style={{ width, height, overflow: "hidden" }}>
              <Image
                style={styles.image}
                source={{ uri: photoSourceUri(item) }}
              />
            </View>
          )}
        />
      )}
      {photos.length > 1 && (
        <View style={styles.dots}>
          {photos.map((photo, i) => (
            <View
              key={`${photo.filename}-dot-${i}`}
              style={[styles.dot, i === index && styles.dotActive]}
            />
          ))}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "cover",
  },
  dots: {
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
    paddingTop: 12,
    paddingBottom: 4,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: palette.dotInactive,
  },
  dotActive: {
    backgroundColor: palette.accent,
  },
});
