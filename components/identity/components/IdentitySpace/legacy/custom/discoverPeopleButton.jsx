
import React from "react";
import { Pressable, Text, View } from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";


const DiscoverPeopleButton = ({
  onPress, scale, spacing ,
  title = "Discover People",
  subtitle = "Build your own talent space",
}) => {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${subtitle}`}
      style={{
        width: "100%",
        marginTop: spacing(24),
        borderRadius: scale(19),
        overflow: "hidden",
        borderWidth: 1,
        borderColor: "#A9824D",
        shadowColor: "#000000",
        shadowOffset: { width: 0, height: scale(4) },
        shadowOpacity: 0.3,
        shadowRadius: scale(8),
        elevation: 5,
      }}
    >
      <LinearGradient
        colors={["#171411", "#332416", "#171411"]}
        locations={[0, 0.48, 1]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={{
          minHeight: scale(68),
          paddingHorizontal: spacing(16),
          paddingVertical: spacing(10),
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        {/* Soft top-edge champagne reflection */}
        <LinearGradient
          colors={[
            "rgba(255,240,194,0.18)",
            "rgba(255,240,194,0.04)",
            "rgba(255,240,194,0)",
          ]}
          locations={[0, 0.5, 1]}
          start={{ x: 0, y: 0 }}
          end={{ x: 0, y: 1 }}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: scale(24),
          }}
        />

        {/* Icon medallion */}
        <View
          style={{
            width: scale(43),
            height: scale(43),
            borderRadius: scale(14),
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(232,185,90,0.10)",
            borderWidth: 1,
            borderColor: "rgba(255,228,160,0.42)",
          }}
        >
          <Ionicons
            name="people-outline"
            size={scale(23)}
            color="#F0CB83"
          />
        </View>

        {/* Title and subtitle */}
        <View
          style={{
            flex: 1,
            marginLeft: spacing(13),
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              color: "#FFE4A0",
              fontSize: scale(15),
              fontWeight: "900",
              letterSpacing: scale(0.25),
            }}
          >
            {title}
          </Text>

          <Text
            style={{
              color: "#C5B59A",
              fontSize: scale(10.5),
              fontWeight: "500",
              letterSpacing: scale(0.25),
              marginTop: scale(3),
            }}
          >
            {subtitle}
          </Text>
        </View>

        {/* Forward indicator */}
        <View
          style={{
            width: scale(30),
            height: scale(30),
            borderRadius: scale(15),
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(232,185,90,0.12)",
            borderWidth: 1,
            borderColor: "rgba(255,228,160,0.25)",
          }}
        >
          <Ionicons
            name="arrow-forward"
            size={scale(15)}
            color="#E8B95A"
          />
        </View>
      </LinearGradient>
    </Pressable>
  );
};

export default DiscoverPeopleButton;
