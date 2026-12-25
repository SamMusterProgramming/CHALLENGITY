
import React from "react";
import {
  Image,
  Pressable,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";

import CountryFlag from "../../../../../../common/CountryFlag";

const FriendCard = ({
  friend,
  width,
  height,
  scale,
}) => {
  const profileImage =
    friend?.profileImage?.publicUrl ||
    null;

  const coverImage =
    friend?.coverImage?.publicUrl ||
    null;

  const name =
    friend?.name ||
    friend?.fullname ||
    friend?.username ||
    "Unknown";

  const username = friend?.username
    ? `@${friend.username}`
    : null;

  const talent =
    friend?.talent &&
    friend.talent !== "add your profession"
      ? friend.talent
      : "Creator";

  const region =
    friend?.city ||
    friend?.state ||
    friend?.region ||
    "";

  const country = (
    friend?.country || "US"
  ).toUpperCase();

  return (
    <Pressable
      onPress={() => {
        router.push({
          pathname: "/ProfileScreen",
          params: {
            profile_id: friend._id,
            arena_id: null,
          },
        });
      }}
      style={{
        width,
        height,
        borderRadius: scale(8),
        overflow: "hidden",
        backgroundColor: "#19191C",
        borderWidth: 1,
        borderColor: "rgba(255,255,255,0.09)",
        shadowColor: "#000",
        shadowOffset: { width: 0, height: scale(5) },
        shadowOpacity: 0.28,
        shadowRadius: scale(9),
        elevation: 5,
      }}
    >
      {/* Cover image */}
      {coverImage ? (
        <Image
          source={{ uri: coverImage }}
          resizeMode="cover"
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
            borderRadius: scale(8),
          }}
        />
      ) : (
        <LinearGradient
          colors={["#383139", "#202025", "#121317"]}
          locations={[0, 0.55, 1]}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />
      )}

      {/* Image overlay */}
      <LinearGradient
        colors={[
          "rgba(12,12,16,0.12)",
          "rgba(0,0,0,0.68)",
          "rgba(0,0,0,0.88)",
          "rgba(0,0,0,0.98)",
        ]}
        locations={[0, 0.35, 0.68, 1]}
        style={{
          position: "absolute",
          width: "100%",
          height: "100%",
          borderRadius: scale(8),
        }}
      />

      {/* Subtle top highlight */}
      <LinearGradient
        colors={[
          "rgba(255,255,255,0.13)",
          "rgba(255,255,255,0.025)",
          "transparent",
        ]}
        locations={[0, 0.45, 1]}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: "45%",
        }}
      />

      <View
        style={{
          flex: 1,
          alignItems: "center",
          paddingHorizontal: scale(8),
          paddingTop: scale(13),
          paddingBottom: scale(9),
        }}
      >
        {/* Profile image */}
        <View
          style={{
            width: scale(62),
            height: scale(62),
            borderRadius: scale(31),
            padding: scale(0.4),
            backgroundColor: "#D9AD68",
            borderWidth: 1,
            borderColor: "#F4D49A",
            shadowColor: "#E8B95A",
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.38,
            shadowRadius: scale(8),
            elevation: 5,
          }}
        >
          <View
            style={{
              flex: 1,
              borderRadius: scale(29),
              overflow: "hidden",
              backgroundColor: "#29272A",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {profileImage ? (
              <Image
                source={{ uri: profileImage }}
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: "100%",
                }}
              />
            ) : (
              <Ionicons
                name="person"
                size={scale(29)}
                color="#C6A36D"
              />
            )}
          </View>
        </View>

        {/* Name */}
        <Text
          numberOfLines={1}
          style={{
            width: "100%",
            marginTop: scale(9),
            textAlign: "center",
            color: "#FFFFFF",
            fontSize: scale(12),
            fontWeight: "800",
            letterSpacing: 0.25,
            textShadowColor: "rgba(0,0,0,0.65)",
            textShadowOffset: { width: 0, height: 1 },
            textShadowRadius: scale(4),
          }}
        >
          {name}
        </Text>

        {/* Username */}
        {username && (
          <Text
            numberOfLines={1}
            style={{
              maxWidth: "100%",
              marginTop: scale(2),
              color: "rgba(255,255,255,0.62)",
              fontSize: scale(9),
              fontWeight: "500",
              letterSpacing: 0.2,
            }}
          >
            {username}
          </Text>
        )}

        {/* Talent */}
        <View
          style={{
            marginTop: scale(7),
            paddingHorizontal: scale(10),
            paddingVertical: scale(4),
            borderRadius: scale(20),
            backgroundColor: "rgba(218,169,94,0.14)",
            borderWidth: 1,
            borderColor: "rgba(232,185,90,0.35)",
            maxWidth: "90%",
          }}
        >
          <Text
            numberOfLines={1}
            style={{
              color: "#F0CB8B",
              fontSize: scale(8),
              fontWeight: "700",
              letterSpacing: 0.6,
            }}
          >
            {talent.toUpperCase()}
          </Text>
        </View>

        <View style={{ flex: 1 }} />

        {/* Location */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            maxWidth: "100%",
          }}
        >
          <CountryFlag
            size={scale(13)}
            code={country}
          />

          {!!region && (
            <Text
              numberOfLines={1}
              style={{
                marginLeft: scale(5),
                color: "rgba(255,255,255,0.78)",
                fontSize: scale(8.5),
                fontWeight: "500",
                flexShrink: 1,
              }}
            >
              {region}
            </Text>
          )}

          {!!region && (
            <Text
              style={{
                marginHorizontal: scale(4),
                color: "rgba(255,255,255,0.35)",
                fontSize: scale(8),
              }}
            >
              ·
            </Text>
          )}

          <Text
            style={{
              color: "rgba(255,255,255,0.55)",
              fontSize: scale(8),
              fontWeight: "600",
              letterSpacing: 0.4,
            }}
          >
            {country}
          </Text>
        </View>
      </View>
    </Pressable>
  );
};

export default FriendCard;
