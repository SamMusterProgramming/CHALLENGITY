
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
import { MaterialCommunityIcons, Ionicons } from "@expo/vector-icons";

import { useGlobalContext } from "../../../context/GlobalProvider";
import { countries } from "../../../utilities/TypeData";

import {
  deleteUserNotification,
  getNotificationByUser,
  updateNotificationByUser,
} from "../../../apiCalls/notifications";

import {
  acceptFriendRequest,
  removeFriendRequest,
} from "../../../apiCalls/user";

const GOLD = "#E8B95A";
const BRIGHT_GOLD = "#FFE3A3";
const MUTED = "#A0A0A6";

export default function DisplaySocialNotification({
  notification,
  setNotifications,
  user,
}) {
  const {
    userFriendData,
    setUserFriendData,
    scale,
    userFriends,
    setUserFriends,
    setUserFriendRequestsReceived,
  } = useGlobalContext();

  const [isRead, setIsRead] = useState(notification.is_read);
  const [not, setNot] = useState(null);

  const s = (value) =>
    typeof scale === "function" ? scale(value) : value;

  const metadata = notification.metadata || {};
  const presentation = notification.presentation || {};

  const region = countries.find(
    (country) => country.code === metadata.sender_region
  );

  const imageUri =
    presentation.image ||
    user?.profileImage?.publicUrl ||
    null;

  useEffect(() => {
    setIsRead(notification.is_read);
  }, [notification.is_read]);

  // REFRESH NOTIFICATIONS
  useEffect(() => {
    if (!user?._id) return;

    getNotificationByUser(user._id, setNotifications);

    if (not) setNot(null);
  }, [not, userFriends]);

  // MARK AS READ
  const markAsRead = () => {
    if (isRead) return;

    setIsRead(true);
    updateNotificationByUser(notification._id, setNot);
  };

  // DELETE NOTIFICATION
  const deleteNotification = () => {
    deleteUserNotification(notification._id, setNot);

    setNotifications((previous) =>
      previous.filter((item) => item._id !== notification._id)
    );
  };

  // NOTIFICATION ACTION
  const handleAction = () => {
    markAsRead();

    switch (notification.type) {
      case "followers":
      case "friend_request_accepted":
      case "friend_request_accepted_byou":
      case "friend_request":
        router.push({
          pathname: "/ProfileScreen",
          params: {
            profile_id: notification.sender_id,
            arena_id: null,
          },
        });
        break;

      default:
        break;
    }
  };

  // ACCEPT FRIEND REQUEST
  const acceptFRequest = async () => {
    await acceptFriendRequest(
      notification.sender_id,
      user._id,
      setUserFriends,
      setUserFriendRequestsReceived
    );
  };

  // DECLINE FRIEND REQUEST
  const denyFriendRequest = () => {
    markAsRead();

    const rawBody = {
      _id: notification.sender_id,
    };

    removeFriendRequest(
      user._id,
      rawBody,
      setUserFriendData
    );
  };

  // --------------------------------------------------
  // VISUAL STATE — SAME AS ARENA / STAGE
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

  const gradientId = `socialNotification-${String(
    notification?._id || "item"
  ).replace(/[^a-zA-Z0-9_-]/g, "")}`;

  // --------------------------------------------------
  // SVG NOTIFICATION DESIGN — SAME AS ARENA / STAGE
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

        <LinearGradient
          id={`${gradientId}-selected`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <Stop
            offset="0"
            stopColor="#75552E"
            stopOpacity={isRead ? "0.08" : "1"}
          />
          <Stop
            offset="0.45"
            stopColor="#332416"
            stopOpacity={isRead ? "0.04" : "1"}
          />
          <Stop
            offset="1"
            stopColor="#171411"
            stopOpacity={isRead ? "0.02" : "1"}
          />
        </LinearGradient>

        <LinearGradient
          id={`${gradientId}-edge`}
          x1="0"
          y1="0"
          x2="1"
          y2="1"
        >
          <Stop offset="0" stopColor="#FFF0C2" />
          <Stop offset="0.25" stopColor="#FFD77F" />
          <Stop offset="0.58" stopColor="#C58A3D" />
          <Stop offset="0.85" stopColor="#FFE4A0" />
          <Stop offset="1" stopColor="#B77A32" />
        </LinearGradient>

        <LinearGradient
          id={`${gradientId}-trail`}
          x1="0"
          y1="0"
          x2="1"
          y2="0"
        >
          <Stop
            offset="0"
            stopColor={current.curve}
            stopOpacity="0"
          />
          <Stop
            offset="0.35"
            stopColor={current.curve}
            stopOpacity={isRead ? "0.12" : "0.65"}
          />
          <Stop
            offset="0.78"
            stopColor={current.curve}
            stopOpacity={isRead ? "0.2" : "0.9"}
          />
          <Stop
            offset="1"
            stopColor={current.curve}
            stopOpacity={isRead ? "0.08" : "0.4"}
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

        {/* NOTIFICATION CONTENT */}

        <View
          style={{
            minHeight: s(87),
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: s(12),
            paddingRight: s(8),
            paddingVertical: s(10),
          }}
        >
          <Pressable
            onPress={handleAction}
            className="flex-1 flex-row items-center"
            style={{
              minWidth: 0,
            }}
          >
            {/* PROFILE IMAGE */}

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
                  resizeMode="cover"
                  style={{
                    width: s(55),
                    height: s(55),
                    borderRadius: s(999),
                    backgroundColor: "#292D32",
                  }}
                />
              ) : (
                <MaterialCommunityIcons
                  name="account"
                  size={s(25)}
                  color={current.accent}
                />
              )}

              {/* UNREAD INDICATOR */}

              {/* {!isRead && (
                <View
                  style={{
                    position: "absolute",
                    top: -s(4),
                    right: -s(4),
                    width: s(10),
                    height: s(10),
                    borderRadius: s(5),
                    backgroundColor: GOLD,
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

            {/* NOTIFICATION INFORMATION */}

            <View
              style={{
                flex: 1,
                minWidth: 0,
                marginLeft: s(14),
                paddingRight: s(5),
                justifyContent: "center",
              }}
            >
              {/* TITLE */}

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: current.title,
                    fontSize: s(12),
                    fontWeight: "800",
                    letterSpacing: 0.15,
                    flexShrink: 1,
                  }}
                >
                  {metadata.sender_name || "Someone"}
                </Text>

                <MaterialCommunityIcons
                  name="account-multiple-outline"
                  size={s(13)}
                  color={current.accent}
                  style={{
                    marginLeft: s(6),
                  }}
                />
              </View>

              {/* REGION */}

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: s(4),
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: current.subtitle,
                    fontSize: s(10),
                    fontWeight: "600",
                  }}
                >
                  {region?.name || "United States"}
                  {" "}
                  {region?.flag ||
                    countries.find(
                      (country) => country.code === "US"
                    )?.flag}
                </Text>
              </View>

              {/* MESSAGE */}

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
                {presentation.text || "New social activity"}
              </Text>
            </View>
          </Pressable>

          {/* DELETE ACTION */}

          <Pressable
            onPress={deleteNotification}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel="Delete notification"
            style={{
              width: s(56),
              height: s(40),
              alignItems: "center",
              justifyContent: "center",
              marginLeft: s(3),
              borderLeftWidth: 1,
              borderLeftColor: isRead
                ? "rgba(160,160,166,0.12)"
                : "rgba(255,228,160,0.16)",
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
                  ? "rgba(160,160,166,0.07)"
                  : "rgba(232,185,90,0.09)",
                borderWidth: 1,
                borderColor: isRead
                  ? "rgba(160,160,166,0.16)"
                  : "rgba(232,185,90,0.22)",
              }}
            >
              <MaterialCommunityIcons
                name="trash-can-outline"
                size={s(16)}
                color={isRead ? MUTED : BRIGHT_GOLD}
              />
            </View>
          </Pressable>
        </View>

        {/* FRIEND REQUEST ACTIONS */}

        {notification.type === "friend_request" && (
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: s(12),
              paddingBottom: s(11),
              gap: s(9),
            }}
          >
            <Pressable
              onPress={acceptFRequest}
              accessibilityRole="button"
              accessibilityLabel="Accept friend request"
              className="flex-1 flex-row items-center justify-center rounded-xl"
              style={{
                height: s(36),
                backgroundColor: "rgba(232,185,90,0.18)",
                borderWidth: 1,
                borderColor: "rgba(232,185,90,0.45)",
              }}
            >
              <Ionicons
                name="checkmark"
                size={s(17)}
                color={GOLD}
              />

              <Text
                style={{
                  color: "#FFF0CD",
                  fontSize: s(11),
                  fontWeight: "700",
                  marginLeft: s(5),
                }}
              >
                Accept
              </Text>
            </Pressable>

            <Pressable
              onPress={denyFriendRequest}
              accessibilityRole="button"
              accessibilityLabel="Decline friend request"
              className="flex-1 flex-row items-center justify-center rounded-xl"
              style={{
                height: s(36),
                backgroundColor: "rgba(255,255,255,0.035)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.10)",
              }}
            >
              <Ionicons
                name="close"
                size={s(17)}
                color="#D0CFD2"
              />

              <Text
                style={{
                  color: "#D0CFD2",
                  fontSize: s(11),
                  fontWeight: "600",
                  marginLeft: s(5),
                }}
              >
                Decline
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
