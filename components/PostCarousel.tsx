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
import type { PostPhoto } from "../types/imageData";
import { photoSourceUri } from "../utils/imageStorage";

type PostCarouselProps = {
  photos: PostPhoto[];
};

export default function PostCarousel({ photos }: PostCarouselProps) {
  const width = Dimensions.get("window").width;
  const [index, setIndex] = useState(0);
  const [height, setHeight] = useState(0);

  const onMomentumScrollEnd = (
    event: NativeSyntheticEvent<NativeScrollEvent>
  ) => {
    const nextIndex = Math.round(event.nativeEvent.contentOffset.x / width);
    setIndex(nextIndex);
  };

  if (photos.length === 0) {
    return <View style={styles.flex} />;
  }

  if (photos.length === 1) {
    return (
      <View style={styles.flex}>
        <Image
          style={styles.image}
          source={{ uri: photoSourceUri(photos[0]) }}
        />
      </View>
    );
  }

  return (
    <View
      style={styles.flex}
      onLayout={(event) => setHeight(event.nativeEvent.layout.height)}
    >
      {height > 0 && (
        <FlatList
          data={photos}
          keyExtractor={(item, i) => `${item.filename}-${i}`}
          horizontal
          pagingEnabled
          showsHorizontalScrollIndicator={false}
          onMomentumScrollEnd={onMomentumScrollEnd}
          getItemLayout={(_, i) => ({
            length: width,
            offset: width * i,
            index: i,
          })}
          renderItem={({ item }) => (
            <View style={{ width, height }}>
              <Image
                style={styles.image}
                source={{ uri: photoSourceUri(item) }}
              />
            </View>
          )}
        />
      )}
      <View style={styles.dots}>
        {photos.map((photo, i) => (
          <View
            key={`${photo.filename}-dot-${i}`}
            style={[styles.dot, i === index && styles.dotActive]}
          />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    justifyContent: "center",
  },
  image: {
    width: "100%",
    height: "100%",
    resizeMode: "contain",
  },
  dots: {
    position: "absolute",
    bottom: 16,
    left: 0,
    right: 0,
    flexDirection: "row",
    justifyContent: "center",
    gap: 6,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "rgba(128, 128, 128, 0.5)",
  },
  dotActive: {
    backgroundColor: "#3B6EF5",
  },
});
