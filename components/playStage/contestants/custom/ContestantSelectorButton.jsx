
import React, { useRef } from "react";
import {
  Pressable,
  Animated,
  View,
  Text,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function ContestantSelectorButton({
  onPress,
  scale,
  width,
  height,
}) {
  const scaleAnim = useRef(new Animated.Value(1)).current;

  const handlePress = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 0.96,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        friction: 6,
        tension: 180,
        useNativeDriver: true,
      }),
    ]).start();

    onPress?.();
  };

  return (
    <Animated.View
      style={{
        width,
        height,
        transform: [{ scale: scaleAnim }],
      }}
    >
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel="Select a contestant"
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
        //   backgroundColor: "#090000",
        //   borderRadius: scale(12),
        //   borderWidth: 1,
          borderColor: "#343B46",
          overflow: "hidden",
        }}
        className = "border-r-2 border-b-2 rounded-br-xl "
      >
        {/* Subtle top accent */}
        {/* <View
          style={{
            position: "absolute",
            top: 0,
            left: scale(10),
            right: scale(10),
            height: scale(2),
            backgroundColor: "#B58B5D",
            opacity: 0.8,
            borderBottomLeftRadius: scale(3),
            borderBottomRightRadius: scale(3),
          }}
        /> */}

        {/* Selection icon */}
        <View
          style={{
            width: scale(34),
            height: scale(34),
            borderRadius: scale(10),
            // backgroundColor: "#252C37",
            // borderWidth: 1,
            // borderColor: "#3A424F",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialCommunityIcons
            name="trophy-outline"
            size={scale(22)}
            color="gold"
          />
        </View>

        {/* Divider */}
        {/* <View
          style={{
            width: scale(25),
            height: 1,
            backgroundColor: "#3A414C",
            marginTop: scale(7),
            marginBottom: scale(5),
          }}
        /> */}

        <Text
          style={{
            color: "#C4C8CE",
            fontSize: scale(9),
            fontWeight: "700",
            letterSpacing: 1,
          }}
          className= "mb-2"
        >
         VOTE
        </Text>

      
      </Pressable>
    </Animated.View>
  );
}
