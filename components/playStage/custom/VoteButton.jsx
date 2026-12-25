

import React, { useRef } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

export default function VoteButton({
  position,
  onPress,
  isVoted,
  voteCount,
  scale,
  spacing,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.97,
        friction: 5,
        tension: 180,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 5,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();

    onPress?.();
  };

  const compact = false // position !== "T";

  const colors = isVoted
    ? ["#E8C66F", "#DDB34E", "#BD8B2D"]
    :  ["gray", "lightgray", "gray"]

  const edgeColors = isVoted
    ?  ["#45434A", "#9A804E", "#45434A", "#242936"]
    : ["#45434A", "#9A804E", "#45434A", "#242936"];

    const textColor = isVoted ? "#292012" : "#000000";
    const iconColor = isVoted ? "#493719" : "#000000";

  return (
    <Animated.View
      style={{
        width: "100%",
        transform: [{ scale: scaleAnim }],
      }}
    >
        <Pressable
          onPress={handlePress}
          style={{
            width: "100%",
            minHeight: scale(compact ? 28 : 30),
            borderRadius: scale(8),
            overflow: "hidden",
            justifyContent: "center",
          }}
        >
          {/* Midnight interior */}
          <LinearGradient
              colors={
                colors
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
              }}
            />

          <View
            style={{
              width: "100%",
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              paddingHorizontal: scale(10),
            }}
          >
            <MaterialCommunityIcons
              name={isVoted ? "check-circle-outline" : "trophy-outline"}
              size={Math.min(scale(17), scale(17))}
              color={iconColor}
            />

            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                textAlign: "center",
                color: textColor,
                fontSize: scale(compact ? 9 : 9),
                fontWeight: "800",
                letterSpacing: scale(0.2),
              }}
            >
              {isVoted ? "VOTE ADDED" : "CASTE VOTE"}
            </Text>

            <Text
              style={{
                color: textColor,
                fontSize: scale(compact ? 9 : 9),
                fontWeight: "800",
                // minWidth: scale(20),
                textAlign: "right",
              }}
            >
              {voteCount ?? 0}
            </Text>
          </View>
        </Pressable>
      {/* </LinearGradient> */}
    </Animated.View>
  );
}
