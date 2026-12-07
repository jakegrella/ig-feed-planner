import { useEffect, useRef, useState } from "react";
import { Dimensions, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";
import type { PostPhoto } from "../types/imageData";
import PhotoReorderGridItem from "./PhotoReorderGridItem";

type PhotoReorderGridProps = {
  photos: PostPhoto[];
  onOrderChange: (photos: PostPhoto[]) => void;
};

const NUM_COLUMNS = 4;

export default function PhotoReorderGrid({
  photos,
  onOrderChange,
}: PhotoReorderGridProps) {
  const screenWidth = Dimensions.get("window").width;
  const itemWidth = screenWidth / NUM_COLUMNS;
  const itemHeight = itemWidth;
  const [order, setOrder] = useState(photos);
  const [scrollEnabled, setScrollEnabled] = useState(true);
  const orderRef = useRef(order);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!draggingRef.current) {
      setOrder(photos);
      orderRef.current = photos;
    }
  }, [photos]);

  const handleMove = (filename: string, toIndex: number) => {
    setOrder((prev) => {
      const fromIndex = prev.findIndex((item) => item.filename === filename);
      if (fromIndex === -1 || fromIndex === toIndex) return prev;

      const next = [...prev];
      const [moved] = next.splice(fromIndex, 1);
      next.splice(toIndex, 0, moved);
      orderRef.current = next;
      return next;
    });
  };

  const handleDragStart = () => {
    draggingRef.current = true;
    setScrollEnabled(false);
  };

  const handleDragEnd = () => {
    draggingRef.current = false;
    setScrollEnabled(true);
    onOrderChange(orderRef.current);
  };

  const rows = Math.ceil(order.length / NUM_COLUMNS);

  return (
    <ScrollView
      style={{ flex: 1 }}
      contentContainerStyle={{ paddingBottom: 24 }}
      scrollEnabled={scrollEnabled}
    >
      <View
        style={{
          height: rows * itemHeight,
          width: screenWidth,
        }}
      >
        {order.map((photo, index) => (
          <PhotoReorderGridItem
            key={photo.filename}
            photo={photo}
            index={index}
            itemWidth={itemWidth}
            itemHeight={itemHeight}
            numColumns={NUM_COLUMNS}
            itemCount={order.length}
            isCover={index === 0}
            onDragStart={handleDragStart}
            onDragEnd={handleDragEnd}
            onMove={handleMove}
          />
        ))}
      </View>
    </ScrollView>
  );
}
