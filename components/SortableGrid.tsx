import { useEffect, useRef, useState } from "react";
import { View } from "react-native";
import type { ImageData } from "../types/imageData";
import SortableGridItem from "./SortableGridItem";

type SortableGridProps = {
  data: ImageData[];
  numColumns: number;
  itemWidth: number;
  itemHeight: number;
  onDragStart: () => void;
  onDragEnd: (data: ImageData[]) => void;
  onItemPress: (item: ImageData) => void;
};

export default function SortableGrid({
  data,
  numColumns,
  itemWidth,
  itemHeight,
  onDragStart,
  onDragEnd,
  onItemPress,
}: SortableGridProps) {
  const [order, setOrder] = useState(data);
  const orderRef = useRef(order);
  const draggingRef = useRef(false);

  useEffect(() => {
    if (!draggingRef.current) {
      setOrder(data);
      orderRef.current = data;
    }
  }, [data]);

  const handleMove = (key: string, toIndex: number) => {
    setOrder((prev) => {
      const fromIndex = prev.findIndex((item) => item.key === key);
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
    onDragStart();
  };

  const handleDragEnd = () => {
    draggingRef.current = false;
    onDragEnd(orderRef.current);
  };

  const rows = Math.ceil(order.length / numColumns);

  return (
    <View style={{ height: rows * itemHeight, width: itemWidth * numColumns }}>
      {order.map((item, index) => (
        <SortableGridItem
          key={item.key}
          item={item}
          index={index}
          itemWidth={itemWidth}
          itemHeight={itemHeight}
          numColumns={numColumns}
          itemCount={order.length}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
          onMove={handleMove}
          onItemPress={onItemPress}
        />
      ))}
    </View>
  );
}
