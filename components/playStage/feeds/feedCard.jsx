

import React, { useState, useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  Animated,
  Easing,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";

const FeedCard = ({
  item,
  onEdit,
  onDelete,
  animateEntrance = false,
}) => {
  const { scale, spacing, user } = useGlobalContext();

  // --------------------------------
  // ENTRANCE ANIMATION
  // --------------------------------

  const entrance = useRef(
    new Animated.Value(animateEntrance ? 0 : 1)
  ).current;

  const highlight = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    if (!animateEntrance) return;

    entrance.setValue(0);
    highlight.setValue(0);

    Animated.parallel([
      // Card movement and settling
      Animated.sequence([
        Animated.delay(80),
        Animated.parallel([
          Animated.timing(entrance, {
            toValue: 1,
            duration: 780,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          }),
        ]),
      ]),

      // Gold highlight blooming and fading
      Animated.sequence([
        Animated.delay(100),
        Animated.timing(highlight, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: true,
        }),
        Animated.timing(highlight, {
          toValue: 0,
          duration: 650,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: true,
        }),
      ]),
    ]).start();
  }, [animateEntrance, entrance, highlight]);

  const translateY = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [22, 0],
  });

  const scaleValue = entrance.interpolate({
    inputRange: [0, 1],
    outputRange: [0.965, 1],
  });

  const highlightOpacity = highlight.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 0.55],
  });

  // --------------------------------
  // FEED INFORMATION
  // --------------------------------

  const feeder = item?.feeder;

  const feederName =
    feeder?.name || feeder?.username || "Itri Member";

  const profileImage = feeder?.profileImage?.publicUrl;

  const country = feeder?.country || "Unknown location";

  const isOwner =
    item?.feeder_id?.toString() === user?._id?.toString();

  const feedDate = item?.createdAt
    ? new Date(item.createdAt).toLocaleDateString(undefined, {
        month: "short",
        day: "numeric",
        year: "numeric",
      })
    : "";

  return (
    <Animated.View
      style={{
        width: "100%",
        opacity: entrance,
        transform: [
          { translateY },
          { scale: scaleValue },
        ],
      }}
    >
      <View
        style={{
          width: "100%",
          paddingHorizontal: spacing(13),
          marginBottom: spacing(10),
        }}
      >
        <LinearGradient
          colors={["#201F1C", "#181817"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={{
            borderRadius: scale(13),
            paddingHorizontal: spacing(13),
            paddingVertical: spacing(12),
            backgroundColor: "#1B1B19",
            overflow: "hidden",
          }}
        >
          {/* ANIMATED GOLD BLOOM */}

          <Animated.View
            pointerEvents="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "rgba(221,179,78,0.22)",
              borderWidth: 1,
              borderColor: "rgba(221,179,78,0.65)",
              borderRadius: scale(13),
              opacity: highlightOpacity,
              zIndex: 2,
            }}
          />

          {/* FEEDER HEADER */}

          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center flex-1">
              <View
                style={{
                  width: scale(36),
                  height: scale(36),
                  borderRadius: scale(18),
                  padding: scale(1.5),
                  backgroundColor: "rgba(214,179,106,0.35)",
                }}
              >
                {profileImage ? (
                  <Image
                    source={{ uri: profileImage }}
                    resizeMode="cover"
                    style={{
                      width: "100%",
                      height: "100%",
                      borderRadius: scale(18),
                      backgroundColor: "#292929",
                    }}
                  />
                ) : (
                  <View
                    className="flex-1 items-center justify-center"
                    style={{
                      borderRadius: scale(18),
                      backgroundColor: "#302B22",
                    }}
                  >
                    <Ionicons
                      name="person"
                      size={scale(17)}
                      color="#D6B36A"
                    />
                  </View>
                )}
              </View>

              <View
                className="flex-1"
                style={{ marginLeft: spacing(9) }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: "#F0EDE5",
                    fontSize: scale(12),
                    fontWeight: "800",
                  }}
                >
                  {feederName}
                </Text>

                <View className="flex-row items-center">
                  <Ionicons
                    name="location-outline"
                    size={scale(10)}
                    color="#A99570"
                  />

                  <Text
                    numberOfLines={1}
                    style={{
                      color: "#969087",
                      fontSize: scale(9),
                      marginLeft: spacing(3),
                    }}
                  >
                    {country}
                  </Text>
                </View>
              </View>
            </View>

            <Text
              style={{
                color: "#89837A",
                fontSize: scale(9),
              }}
            >
              {feedDate}
            </Text>
          </View>

          {/* FEED CONTENT */}

          <View style={{ marginTop: spacing(12) }}>
            <Text
              style={{
                color: "#E9E5DC",
                fontSize: scale(13),
                lineHeight: scale(21),
              }}
            >
              {item?.content}
            </Text>
          </View>

          {/* MEDIA */}

          {item?.media?.length > 0 && (
            <View
              style={{
                marginTop: spacing(11),
                gap: spacing(8),
              }}
            >
              {item.media.map((media, index) => (
                <View
                  key={`${media.url}-${index}`}
                  style={{
                    width: "100%",
                    borderRadius: scale(10),
                    overflow: "hidden",
                    backgroundColor: "#292929",
                  }}
                >
                  {media.type === "image" ? (
                    <Image
                      source={{ uri: media.url }}
                      resizeMode="cover"
                      style={{
                        width: "100%",
                        height: scale(180),
                      }}
                    />
                  ) : (
                    <View
                      className="items-center justify-center"
                      style={{
                        height: scale(135),
                        backgroundColor: "#24211C",
                      }}
                    >
                      <Ionicons
                        name="play-circle"
                        size={scale(36)}
                        color="#D6B36A"
                      />
                      <Text
                        style={{
                          color: "#D6B36A",
                          fontSize: scale(8),
                          fontWeight: "800",
                          letterSpacing: scale(1.2),
                          marginTop: spacing(4),
                        }}
                      >
                        VIDEO
                      </Text>
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

          {/* FOOTER */}

          <View
            className="flex-row items-center justify-between"
            style={{
              marginTop: spacing(12),
              paddingTop: spacing(9),
              borderTopWidth: 0.6,
              borderTopColor: "rgba(255,255,255,0.07)",
            }}
          >
            {/* BRAND */}

            <View className="flex-row items-center">
              <Ionicons
                name="sparkles"
                size={scale(12)}
                color="#B99A5D"
              />
              <Text
                style={{
                  color: "#9E927B",
                  fontSize: scale(8),
                  fontWeight: "800",
                  letterSpacing: scale(0.8),
                  marginLeft: spacing(4),
                }}
              >
                ITRI SPOTLIGHT
              </Text>
            </View>

            {/* ACTIONS */}

            <View
              className="flex-row items-center"
              style={{ gap: spacing(13) }}
            >
              {isOwner && (
                <>
                  <Pressable
                    onPress={() => onEdit?.(item)}
                    className="flex-row items-center"
                    hitSlop={8}
                  >
                    <Ionicons
                      name="create-outline"
                      size={scale(14)}
                      color="#C6AE7D"
                    />
                    <Text
                      style={{
                        color: "#C6AE7D",
                        fontSize: scale(10),
                        fontWeight: "700",
                        marginLeft: spacing(4),
                      }}
                    >
                      EDIT
                    </Text>
                  </Pressable>

                  <Pressable
                    onPress={() => onDelete?.(item._id)}
                    className="flex-row items-center"
                    hitSlop={8}
                  >
                    <Ionicons
                      name="trash-outline"
                      size={scale(14)}
                      color="#C77D7D"
                    />
                    <Text
                      style={{
                        color: "#C77D7D",
                        fontSize: scale(10),
                        fontWeight: "700",
                        marginLeft: spacing(4),
                      }}
                    >
                      DELETE
                    </Text>
                  </Pressable>
                </>
              )}

              <View className="flex-row items-center">
                <Ionicons
                  name="heart-outline"
                  size={scale(15)}
                  color="#D68A8A"
                />
                <Text
                  style={{
                    color: "#B9B1A6",
                    fontSize: scale(10),
                    fontWeight: "700",
                    marginLeft: spacing(4),
                  }}
                >
                  {item?.likesCount || 0}
                </Text>
              </View>
            </View>
          </View>
        </LinearGradient>
      </View>
    </Animated.View>
  );
};

export default FeedCard;
