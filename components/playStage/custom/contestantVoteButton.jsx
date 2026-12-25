
import React, { useRef } from "react";
import {
  Pressable,
  Animated,
  View,
  Text,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { Compass } from "lucide-react-native";

export default function ContestantVoteButton({
  onPress,
  scale,
  width,
  height,
  isVoted,
  compass = false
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
        // height,
        transform: [{ scale: scaleAnim }],
      }}
    >
      <Pressable
        onPress={handlePress}
        accessibilityRole="button"
        accessibilityLabel="Select a contestant"
        style={{
          // flex: 1,
          alignItems: "center",
          justifyContent: "center",
          borderColor: "#343B46",
          overflow: "hidden",
        }}
        className = "item s-center justif y-end"
      >
        {/* Selection icon */}
        <View
          style={{
            // width: compass ? scale(28) : scale(34),
            // height: compass ? scale(28) : scale(34),
            borderRadius: scale(10),
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <MaterialCommunityIcons
            name="trophy-outline"
            size={compass ? scale(15) :scale(22)}
            color= {isVoted ? "gold" : "white"}
          />
        </View>

        <Text
          style={{
            color: isVoted ? "gold" : "#C4C8CE",
            fontSize:compass ? scale(7) : scale(9),
            fontWeight: "700",
            letterSpacing: 1,
            marginTop : scale(6)
          }}
          className= "mb- 2"
        >
        {isVoted ?  "VOTED" : "VOTE"}  
        </Text>
      </Pressable>
    </Animated.View>
  );
}
