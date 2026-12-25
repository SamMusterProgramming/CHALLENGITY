
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
} from "react-native";
import Svg, {
  Path,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { router } from "expo-router";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useGlobalContext } from "../../../context/GlobalProvider";
import { countries } from "../../../utilities/TypeData";

import {
  deleteUserNotification,
  getNotificationByUser,
  updateNotificationByUser,
} from "../../../apiCalls/notifications";

import { getArenaById } from "../../../apiCalls/arenas";
import TalentIconSelector from "../../common/talentIconSelector";

const GOLD = "#E8B95A";
const BRIGHT_GOLD = "#FFE3A3";
const MUTED = "#A0A0A6";

export default function DisplayArenaNotification({
  notification,
  setNotifications,
  user,
}) {
  const { scale } = useGlobalContext();

  const [isRead, setIsRead] = useState(notification.is_read);
  const [not, setNot] = useState(null);

  const s = (value) =>
    typeof scale === "function" ? scale(value) : value;

  const metadata = notification.metadata || {};
  const presentation = notification.presentation || {};

  const region = countries.find(
    (country) => country.code === metadata.region
  );

  const imageUri =
    presentation.image ||
    user?.profileImage?.publicUrl ||
    null;

  const performanceTypes = [
    "performance_added",
    "shared_performance",
    "fire_received",
    "comment_received",
    "spotlight_featured",
  ];

  const arenaTypes = [
    "arena_created",
    "shared_arena",
    "follow_arena",
    "star_arena",
  ];

  useEffect(() => {
    setIsRead(notification.is_read);
  }, [notification.is_read]);

  useEffect(() => {
    if (!not) return;

    getNotificationByUser(user._id, setNotifications);
    setNot(null);
  }, [not]);

  const markAsRead = () => {
    if (isRead) return;

    setIsRead(true);
    updateNotificationByUser(notification._id, setNot);
  };

  const deleteNotification = () => {
    deleteUserNotification(notification._id, setNot);

    setNotifications((previous) =>
      previous.filter((item) => item._id !== notification._id)
    );
  };

  const handlePress = async () => {
    markAsRead();

    if (performanceTypes.includes(notification.type)) {
      const arena = await getArenaById(
        notification?.sender_id || notification?.receiver_id,
        notification.metadata._id
      );

      const posts = [];

      arena.posts.slice(0, 8).map((p) => {
        const post = {
          ...p,
          arena: {
            arenaName: arena.arenaName,
            talentType: arena.talentType,
            region: arena.region,
            profileImage: arena.profileImage,
          },
        };

        posts.push(post);
      });

      const updatedPosts = [
        posts.find(
          (p) =>
            p._id.toString() ===
            notification.metadata.postId.toString()
        ),
        ...posts.filter(
          (p) =>
            p._id.toString() !==
            notification.metadata.postId.toString()
        ),
      ];

      router.push({
        pathname: "/arenaPerformancePlayer",
        params: {
          selectedPostId: metadata.post_id,
          type: "",
          arenaPosts: JSON.stringify(updatedPosts),
          arena: JSON.stringify(null),
        },
      });

      return;
    }

    if (arenaTypes.includes(notification.type)) {
      router.push({
        pathname: "/arenaProfile",
        params: {
          arena_id: metadata._id,
        },
      });

      return;
    }
  };

  // --------------------------------------------------
  // VISUAL STATE
  // --------------------------------------------------

  const current = isRead
    ? {
        background: "#202025",
        border: "rgba(160,160,166,0.18)",
        title: "#B8B8BE",
        subtitle: "#85858D",
        message: "#9999A1",
        accent: "#92939D",
        curve: "#777781",
        shadow: "#000000",
        iconBackground: "#292930",
        iconBorder: "rgba(160,160,166,0.2)",
        glow: 0,
      }
    : {
        background: "#211B15",
        border: "rgba(232,185,90,0.42)",
        title: "#FFE3A3",
        subtitle: "#D0B77F",
        message: "#D0C2AA",
        accent: GOLD,
        curve: BRIGHT_GOLD,
        shadow: "#A87535",
        iconBackground: "rgba(232,185,90,0.09)",
        iconBorder: "rgba(232,185,90,0.48)",
        glow: 0.24,
      };

  const gradientId = `arenaNotification-${String(
    notification?._id || "item"
  ).replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // --------------------------------------------------
  // SVG NOTIFICATION DESIGN
  // --------------------------------------------------

  const NotificationDecoration = () => (
    <Svg
      width="100%"
      height="100%"
      viewBox="0 0 400 120"
      preserveAspectRatio="none"
      style={{
        position: "absolute",
        top: 0,
        left: 0,
      }}
    >
      <Defs>
        <LinearGradient
          id={`${gradientId}-base`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <Stop
            offset="0"
            stopColor={isRead ? "#303038" : "#302E35"}
          />
          <Stop
            offset="0.48"
            stopColor={current.background}
          />
          <Stop
            offset="1"
            stopColor={isRead ? "#19191E" : "#171411"}
          />
        </LinearGradient>

        <LinearGradient
          id={`${gradientId}-shine`}
          x1="0"
          y1="0"
          x2="0"
          y2="1"
        >
          <Stop
            offset="0"
            stopColor="#FFFFFF"
            stopOpacity={isRead ? "0.035" : "0.11"}
          />
          <Stop
            offset="0.45"
            stopColor="#FFFFFF"
            stopOpacity={isRead ? "0.008" : "0.025"}
          />
          <Stop
            offset="1"
            stopColor="#FFFFFF"
            stopOpacity="0"
          />
        </LinearGradient>
      </Defs>

      <Path
        d="M0 0H400V120H0Z"
        fill={`url(#${gradientId}-base)`}
      />

      <Path
        d="M0 0H400V120H0Z"
        fill={`url(#${gradientId}-shine)`}
      />
    </Svg>
  );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View
      style={{
        marginHorizontal: s(8),
        marginBottom: s(9),
        position: "relative",
      }}
    >
      <View
        style={{
          minHeight: s(88),
          borderRadius: s(19),
          borderWidth: 1,
          borderColor: current.border,
          backgroundColor: current.background,
          overflow: "hidden",
          shadowColor: current.shadow,
          shadowOpacity: current.glow,
          shadowRadius: s(9),
          shadowOffset: {
            width: 0,
            height: s(3),
          },
          elevation: isRead ? 0 : 3,
        }}
      >
        <NotificationDecoration />

        {/* TOP REFLECTION */}

        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: s(15),
            right: s(15),
            height: 1,
            backgroundColor: isRead
              ? "rgba(255,255,255,0.035)"
              : "rgba(255,240,194,0.24)",
          }}
        />

        <View
          style={{
            minHeight: s(87),
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: s(12),
            paddingRight: s(9),
            paddingVertical: s(10),
          }}
        >
          {/* NOTIFICATION CONTENT */}

          <Pressable
            onPress={handlePress}
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            {/* PROFILE / ARENA ICON */}

            <View
              style={{
                position: "relative",
                width: s(59),
                height: s(59),
                borderRadius: s(999),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: current.iconBackground,
                borderWidth: 1,
                borderColor: current.iconBorder,
                shadowColor: current.accent,
                shadowOpacity: current.glow,
                shadowRadius: s(6),
                shadowOffset: {
                  width: 0,
                  height: 0,
                },
              }}
            >
              {imageUri ? (
                <Image
                  source={{ uri: imageUri }}
                  style={{
                    width: s(55),
                    height: s(55),
                    borderRadius: s(999),
                    backgroundColor: "#292D32",
                  }}
                />
              ) : (
                <MaterialCommunityIcons
                  name="stadium-variant"
                  size={s(25)}
                  color={current.accent}
                />
              )}

              {/* {!isRead && (
                <View
                  style={{
                    position: "absolute",
                    top: -s(4),
                    right: -s(4),
                    width: s(10),
                    height: s(10),
                    borderRadius: s(5),
                    backgroundColor: "#E8B95A",
                    borderWidth: 1.5,
                    borderColor: "#211B15",
                    shadowColor: GOLD,
                    shadowOpacity: 0.8,
                    shadowRadius: s(5),
                    elevation: 3,
                  }}
                />
              )} */}
            </View>

            {/* TEXT CONTENT */}

            <View
              style={{
                flex: 1,
                minWidth: 0,
                marginLeft: s(14),
                paddingRight: s(5),
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: current.title,
                  fontSize: s(12),
                  fontWeight: "800",
                  letterSpacing: 0.15,
                }}
              >
                {metadata.name || "Arena activity"}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: s(4),
                  flexWrap: "nowrap",
                }}
              >
                {metadata.talent && (
                  <>
                    <TalentIconSelector
                      code={metadata.talent}
                      size={s(11)}
                    />

                    <Text
                      numberOfLines={1}
                      style={{
                        color: current.subtitle,
                        fontSize: s(10),
                        fontWeight: "600",
                        marginLeft: s(4),
                      }}
                    >
                      {metadata.talent}
                    </Text>
                  </>
                )}

                {region && (
                  <Text
                    numberOfLines={1}
                    style={{
                      color: current.subtitle,
                      fontSize: s(10),
                      marginLeft: s(7),
                      opacity: 0.85,
                    }}
                  >
                    {region.name} {region.flag}
                  </Text>
                )}
              </View>

              <Text
                numberOfLines={2}
                style={{
                  color: current.message,
                  fontSize: s(10.5),
                  lineHeight: s(14),
                  marginTop: s(5),
                  opacity: isRead ? 0.72 : 0.95,
                }}
              >
                {presentation.text || "New activity in your arena"}
              </Text>
            </View>
          </Pressable>

          {/* DELETE BUTTON */}

          <Pressable
            onPress={deleteNotification}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Delete notification"
            style={{
              width: s(54),
              height: s(40),
              marginLeft: s(5),
              alignItems: "center",
              justifyContent: "center",
              borderLeftWidth: 1,
              borderLeftColor: isRead
                ? "rgba(160,160,166,0.08)"
                : "rgba(255,228,160,0.14)",
            }}
          >
            <View
              style={{
                width: s(29),
                height: s(29),
                borderRadius: s(10),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: isRead
                  ? "rgba(160,160,166,0.055)"
                  : "rgba(232,185,90,0.075)",
                borderWidth: 1,
                borderColor: isRead
                  ? "rgba(160,160,166,0.13)"
                  : "rgba(232,185,90,0.2)",
              }}
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={s(17)}
                color={isRead ? MUTED : BRIGHT_GOLD}
              />
            </View>
          </Pressable>
        </View>
      </View>
    </View>
  );
}
