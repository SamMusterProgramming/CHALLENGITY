
import React, { useEffect, useState, useMemo } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  Pressable,
} from "react-native";
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useGlobalContext } from "../../context/GlobalProvider";
import {
  acceptFriendRequest,
  denyFriendRequest,
  friendRequest,
  getFriendshipStatus,
  removeFriendRequest,
  unfriendRequest,
} from "../../apiCalls/user";
import { getNotificationByUser } from "../../apiCalls/notifications";

export default function FriendButton({ userProfile }) {
  const {
    user,
    userFriends,
    setUserFriends,
    notifications,
    setNotifications,
    userFriendRequestsSent,
    setUserFriendRequestsSent,
    setUserFriendRequestsReceived,
    scale,
    spacing,
  } = useGlobalContext();

  const [status, setStatus] = useState(null);
  const [exist, setExist] = useState(null);
  const [expired, setExpired] = useState(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  // --------------------------------------------------
  // STATUS
  // --------------------------------------------------

  const loadStatus = async () => {
    try {
      const result = await getFriendshipStatus(
        user._id,
        userProfile._id
      );

      setStatus(result?.status || "add");
    } catch (error) {
      console.error("FriendButton status error:", error);
      setStatus("add");
    }
  };

  useEffect(() => {
    if (!user?._id || !userProfile?._id) return;
    loadStatus();
  }, [user?._id, userProfile?._id]);

  // --------------------------------------------------
  // ACTION BODY
  // --------------------------------------------------

  const rawBody = useMemo(
    () => ({
      _id: user._id,
    }),
    [user]
  );

  const targetBody = useMemo(
    () => ({
      _id: userProfile._id,
    }),
    [userProfile]
  );

  // --------------------------------------------------
  // ACTIONS
  // --------------------------------------------------

  const sendFriendRequest = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await friendRequest(
        user._id,
        userProfile._id,
        setUserFriendRequestsSent,
        setExist
      );

      setStatus("pending");
    } catch (error) {
      console.error("sendFriendRequest error:", error);
    } finally {
      setLoading(false);
    }
  };

  const cancelFriendRequest = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await removeFriendRequest(
        user._id,
        userProfile._id,
        setUserFriendRequestsSent
      );

      setStatus("add");
    } catch (error) {
      console.error("cancelFriendRequest error:", error);
    } finally {
      setLoading(false);
    }
  };

  const acceptFriendRequestAction = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await acceptFriendRequest(
        userProfile._id,
        user._id,
        setUserFriends,
        setUserFriendRequestsReceived
      );

      setStatus("friends");
      setMenuOpen(false);
    } catch (error) {
      console.error("acceptFriendRequest error:", error);
    } finally {
      setLoading(false);
    }
  };

  const denyFriendRequestAction = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await denyFriendRequest(
        userProfile._id,
        user._id,
        setUserFriendRequestsReceived
      );

      setStatus("add");
      setMenuOpen(false);
    } catch (error) {
      console.error("denyFriendRequest error:", error);
    } finally {
      setLoading(false);
    }
  };

  const unfriendFriend = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setMenuOpen(false);

      await unfriendRequest(
        userProfile._id,
        user._id,
        setUserFriends
      );

      setStatus("add");
    } catch (error) {
      console.error("unfriendFriend error:", error);
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // REFRESH NOTIFICATIONS
  // --------------------------------------------------

  useEffect(() => {
    if (!exist) return;

    getNotificationByUser(
      user._id,
      setNotifications
    );

    setExist(false);
  }, [exist]);

  useEffect(() => {
    if (!expired) return;

    getNotificationByUser(
      user._id,
      setNotifications
    );

    setExpired(false);
  }, [expired]);

  // --------------------------------------------------
  // MAIN ACTION
  // --------------------------------------------------

  const handleMainAction = () => {
    if (status === "add") {
      sendFriendRequest();
      return;
    }

    if (status === "pending") {
      cancelFriendRequest();
      return;
    }

    if (status === "accept") {
      setMenuOpen((previous) => !previous);
      return;
    }

    if (status === "friends") {
      setMenuOpen((previous) => !previous);
    }
  };

  // --------------------------------------------------
  // STATE CONFIG
  // --------------------------------------------------

  const stateConfig = {
    add: {
      label: "Add Friend",
      subtitle: "Connect with them",
      icon: "account-plus-outline",
      accent: "#B7C7B5",
      text: "#DCE7D9",
      background:"#1D211D",
     border: "rgba(183,199,181,0.34)",
      curve: "#B7C7B5",
      shadow: "#71836D",
    },

    pending: {
      label: "Request Sent",
      subtitle: "Awaiting response",
      icon: "clock-outline",
      accent: "#C5BBA9",
      text: "#E0D8CB",
      background: "#202024",
      border: "rgba(197,187,169,0.28)",
      curve: "#B5A58B",
      shadow: "#77716A",
    },

    accept: {
      label: "Accept Request",
      subtitle: "Respond to request",
      icon: "account-check-outline",
      accent: "#E8B95A",
      text: "#FFE3A3",
      background: "#211B15",
      border: "rgba(232,185,90,0.48)",
      curve: "#E8B95A",
      shadow: "#A87535",
    },

    friends: {
      label: "Friends",
      subtitle: "You're connected",
      icon: "account-multiple-check-outline",
      accent: "#E8B95A",
      text: "#FFE3A3",
      background: "#211B15", // "#1D211D",
      border: "rgba(232,185,90,0.48)",
      curve: "#E8B95A",
      shadow: "#A87535",
    },
  };

  const current = stateConfig[status] || stateConfig.add;

  // --------------------------------------------------
  // DECORATIVE SVG
  // --------------------------------------------------

  // const RelationshipDecoration = () => (
  //   <Svg
  //     width="100%"
  //     height={scale(24)}
  //     viewBox="0 0 200 24"
  //     preserveAspectRatio="none"
  //     style={{
  //       position: "absolute",
  //       left: 0,
  //       right: 0,
  //       bottom: 0,
  //     }}
  //   >
  //     <Defs>
  //       <LinearGradient
  //         id="friendButtonCurve"
  //         x1="0"
  //         y1="0"
  //         x2="1"
  //         y2="0"
  //       >
  //         <Stop
  //           offset="0"
  //           stopColor={current.curve}
  //           stopOpacity="0"
  //         />
  //         <Stop
  //           offset="0.35"
  //           stopColor={current.curve}
  //           stopOpacity="0.7"
  //         />
  //         <Stop
  //           offset="0.78"
  //           stopColor={current.curve}
  //           stopOpacity="0.85"
  //         />
  //         <Stop
  //           offset="1"
  //           stopColor={current.curve}
  //           stopOpacity="0.1"
  //         />
  //       </LinearGradient>
  //     </Defs>

  //     <Path
  //       d="M5 20 C38 20 37 5 76 8 C110 11 112 19 145 13 C165 9 179 8 194 8"
  //       stroke="url(#friendButtonCurve)"
  //       strokeWidth="1.15"
  //       fill="none"
  //       strokeLinecap="round"
  //     />

  //     <Path
  //       d="M20 23 C48 23 51 14 78 15 C102 16 113 23 138 19"
  //       stroke={current.curve}
  //       strokeWidth="0.65"
  //       strokeOpacity="0.2"
  //       fill="none"
  //       strokeLinecap="round"
  //     />

  //     <Circle
  //       cx="76"
  //       cy="8"
  //       r="1.8"
  //       fill={current.curve}
  //       opacity="0.9"
  //     />

  //     <Circle
  //       cx="194"
  //       cy="8"
  //       r="1.5"
  //       fill={current.curve}
  //       opacity="0.8"
  //     />
  //   </Svg>
  // );

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        position: "relative",
        zIndex: menuOpen ? 100 : 1,
      }}
    >
      {/* MAIN RELATIONSHIP BUTTON */}

      <View
        style={{
          width: "100%",
          minHeight: scale(54),
          borderRadius: scale(14),
          borderWidth: 1,
          borderColor: current.border,
          backgroundColor: current.background,
          overflow: "hidden",
          shadowColor: current.shadow,
          shadowOpacity: 0.2,
          shadowRadius: scale(7),
          shadowOffset: {
            width: 0,
            height: scale(3),
          },
          elevation: 3,
        }}
      >
        {/* Subtle top reflection */}

        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: spacing(3),
            right: spacing(3),
            height: 1,
            backgroundColor: "rgba(255,255,255,0.12)",
          }}
        />

        {/* <RelationshipDecoration /> */}

        <View
          style={{
            flex: 1,
            // minHeight: scale(63),
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: spacing(9),
            paddingRight: spacing(6),
          }}
        >
          {/* MAIN ACTION */}

          <TouchableOpacity
            onPress={handleMainAction}
            activeOpacity={0.78}
            disabled={loading}
            style={{
              flex: 1,
              minWidth: 0,
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            {/* ICON MEDALLION */}

            <View
              style={{
                width: scale(35),
                height: scale(35),
                borderRadius: scale(17.5),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(255,255,255,0.035)",
                borderWidth: 1,
                borderColor: `${current.accent}65`,
                shadowColor: current.accent,
                shadowOpacity: 0.22,
                shadowRadius: scale(5),
                shadowOffset: {
                  width: 0,
                  height: 0,
                },
              }}
              className = "p- 1"
            >
              <MaterialCommunityIcons
                name={current.icon}
                size={scale(25)}
                color={current.accent}
              />
            </View>

            {/* TITLE AND SUBTITLE */}

            <View
              style={{
                flex: 1,
                minWidth: 0,
                marginLeft: spacing(7),
                justifyContent: "center",
              }}
            >
              <Text
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={0.8}
                style={{
                  color: current.text,
                  fontSize: scale(12),
                  fontWeight: "800",
                  letterSpacing: 0.15,
                }}
              >
                {current.label}
              </Text>

              <Text
                numberOfLines={1}
                style={{
                  color: current.accent,
                  opacity: 0.72,
                  fontSize: scale(8),
                  fontWeight: "600",
                  letterSpacing: 0.15,
                  marginTop: spacing(6),
                }}
              >
                {current.subtitle}
              </Text>
            </View>
          </TouchableOpacity>

          {/* DROPDOWN TRIGGER */}

          {(status === "friends" || status === "accept") && (
            <TouchableOpacity
              onPress={() =>
                setMenuOpen((previous) => !previous)
              }
              activeOpacity={0.7}
              style={{
                width: scale(24),
                height: scale(35),
                alignItems: "center",
                justifyContent: "center",
                marginLeft: spacing(2),
                borderLeftWidth: 1,
                borderLeftColor: "rgba(255,255,255,0.10)",
              }}
            >
              <MaterialCommunityIcons
                name={menuOpen ? "chevron-up" : "chevron-down"}
                size={scale(18)}
                color={current.accent}
              />
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* FRIENDS DROPDOWN */}

      {status === "friends" && menuOpen && (
        <>
          <Pressable
            onPress={() => setMenuOpen(false)}
            style={{
              position: "absolute",
              top: -500,
              left: -500,
              right: -500,
              bottom: -500,
              zIndex: 10,
            }}
          />

          <View
            style={{
              position: "absolute",
              top: scale(70),
              right: 0,
              width: "100%",
              borderRadius: scale(13),
              borderWidth: 1,
              borderColor: "rgba(183,199,181,0.25)",
              backgroundColor: "#111410",
              overflow: "hidden",
              zIndex: 20,
              elevation: 10,
              shadowColor: "#000",
              shadowOpacity: 0.65,
              shadowRadius: 16,
              shadowOffset: {
                width: 0,
                height: 8,
              },
            }}
          >
            <View
              style={{
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(9),
                borderBottomWidth: 1,
                borderBottomColor: "rgba(255,255,255,0.07)",
              }}
            >
              <Text
                style={{
                  fontSize: scale(9),
                  fontWeight: "800",
                  letterSpacing: 1.2,
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                ACTION
              </Text>
            </View>

            {/* UNFRIEND */}

            <TouchableOpacity
              onPress={unfriendFriend}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(11),
              }}
            >
              <MaterialCommunityIcons
                name="account-minus-outline"
                size={scale(18)}
                color="#D99A8F"
              />

              <Text
                style={{
                  marginLeft: spacing(9),
                  fontSize: scale(12),
                  fontWeight: "600",
                  color: "#D7B0AA",
                }}
              >
                Unfriend
              </Text>
            </TouchableOpacity>

            {/* BLOCK */}

            <TouchableOpacity
              onPress={() => {
                setMenuOpen(false);
                console.log("Block user:", userProfile._id);
              }}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(11),
                borderTopWidth: 1,
                borderTopColor: "rgba(255,255,255,0.06)",
              }}
            >
              <MaterialCommunityIcons
                name="block-helper"
                size={scale(17)}
                color="#B9B9B9"
              />

              <Text
                style={{
                  marginLeft: spacing(9),
                  fontSize: scale(12),
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                Block
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}

      {/* ACCEPT REQUEST DROPDOWN */}

      {status === "accept" && menuOpen && (
        <>
          <Pressable
            onPress={() => setMenuOpen(false)}
            style={{
              position: "absolute",
              top: 0,
              left: -500,
              right: -500,
              bottom: -500,
              zIndex: 10,
            }}
          />

          <View
            style={{
              position: "absolute",
              top: scale(70),
              right: 0,
              width: "100%",
              borderRadius: scale(13),
              borderWidth: 1,
              borderColor: "rgba(232,185,90,0.25)",
              backgroundColor: "#110F0C",
              overflow: "hidden",
              zIndex: 20,
              elevation: 10,
              shadowColor: "#000",
              shadowOpacity: 0.65,
              shadowRadius: 16,
              shadowOffset: {
                width: 0,
                height: 8,
              },
            }}
          >
            <View
              style={{
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(9),
                borderBottomWidth: 1,
                borderBottomColor: "rgba(255,255,255,0.07)",
              }}
            >
              <Text
                style={{
                  fontSize: scale(9),
                  fontWeight: "800",
                  letterSpacing: 1,
                  color: "rgba(255,255,255,0.78)",
                }}
              >
                REQUEST ACTIONS
              </Text>
            </View>

            {/* ACCEPT */}

            <TouchableOpacity
              onPress={acceptFriendRequestAction}
              activeOpacity={0.7}
              disabled={loading}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(11),
              }}
            >
              <MaterialCommunityIcons
                name="account-plus-outline"
                size={scale(18)}
                color="#B7D6A9"
              />

              <Text
                style={{
                  marginLeft: spacing(9),
                  fontSize: scale(12),
                  fontWeight: "600",
                  color: "#B7D6A9",
                }}
              >
                Accept Request
              </Text>
            </TouchableOpacity>

            {/* DENY */}

            <TouchableOpacity
              onPress={denyFriendRequestAction}
              activeOpacity={0.7}
              disabled={loading}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(11),
              }}
            >
              <MaterialCommunityIcons
                name="account-minus-outline"
                size={scale(18)}
                color="#D99A8F"
              />

              <Text
                style={{
                  marginLeft: spacing(9),
                  fontSize: scale(12),
                  fontWeight: "600",
                  color: "#D99A8F",
                }}
              >
                Deny Request
              </Text>
            </TouchableOpacity>

            {/* BLOCK */}

            <TouchableOpacity
              onPress={() => {
                setMenuOpen(false);
                console.log("Block user:", userProfile._id);
              }}
              activeOpacity={0.7}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingHorizontal: spacing(12),
                paddingVertical: spacing(11),
                borderTopWidth: 1,
                borderTopColor: "rgba(255,255,255,0.06)",
              }}
            >
              <MaterialCommunityIcons
                name="block-helper"
                size={scale(17)}
                color="#B9B9B9"
              />

              <Text
                style={{
                  marginLeft: spacing(9),
                  fontSize: scale(12),
                  fontWeight: "600",
                  color: "rgba(255,255,255,0.68)",
                }}
              >
                Block
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
    </View>
  );
}
