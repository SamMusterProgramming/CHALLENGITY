
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  Easing,
  Text,
  View,
} from "react-native";

const MarqueeText = ({
  text,
  speed = 40,
  gap = 45,
  containerClassName = "",
  textClassName = "",
  containerStyle,
  textStyle,
}) => {
  const translateX = useRef(new Animated.Value(0)).current;

  const [containerWidth, setContainerWidth] = useState(0);
  const [textWidth, setTextWidth] = useState(0);

  const content = String(text ?? "");
  const distance = textWidth + gap;

  useEffect(() => {
    if (!content || !textWidth || !containerWidth || speed <= 0) return;

    translateX.setValue(0);

    const animation = Animated.loop(
      Animated.timing(translateX, {
        toValue: -distance,
        duration: (distance / speed) * 1000,
        easing: Easing.linear,
        useNativeDriver: true,
        isInteraction: false,
      })
    );

    animation.start();

    return () => animation.stop();
  }, [content, textWidth, containerWidth, distance, speed, translateX]);

  if (!content) return null;

  return (
    <View
      className={`overflow-hidden ${containerClassName}`}
      style={containerStyle}
      onLayout={(event) =>
        setContainerWidth(event.nativeEvent.layout.width)
      }
    >
      {/* Measure the actual full text width */}
      <Text
        accessible={false}
        className={textClassName}
        style={[
          textStyle,
          {
            position: "absolute",
            left: 0,
            top: 0,
            opacity: 0,
            alignSelf: "flex-start",
            flexShrink: 0,
            includeFontPadding: false,
          },
        ]}
        onTextLayout={(event) => {
          const lines = event.nativeEvent.lines;

          if (lines?.length) {
            const width = lines.reduce(
              (total, line) => total + line.width,
              0
            );

            setTextWidth(width);
          }
        }}
      >
        {content}
      </Text>

      {textWidth > 0 && containerWidth > 0 && (
        <Animated.View
          pointerEvents="none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            flexShrink: 0,
            transform: [{ translateX }],
          }}
        >
          {Array.from(
            { length: Math.ceil(containerWidth / distance) + 2 },
            (_, index) => (
              <Text
                key={index}
                numberOfLines={1}
                ellipsizeMode="clip"
                className={textClassName}
                style={[
                  textStyle,
                  {
                    width: textWidth,
                    flexShrink: 0,
                    marginRight: gap,
                    includeFontPadding: false,
                  },
                ]}
              >
                {content}
              </Text>
            )
          )}
        </Animated.View>
      )}
    </View>
  );
};

export default MarqueeText;

