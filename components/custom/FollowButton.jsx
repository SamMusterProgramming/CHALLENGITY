
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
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
  addFollowing,
  getFollowshipStatus,
  unFollowings,
} from "../../apiCalls/user";

export default function FollowButton({ userProfile }) {
  const {
    user,
    setUserFollowings,
    scale,
    spacing,
  } = useGlobalContext();

  const [status, setStatus] = useState(null);

  // --------------------------------------------------
  // STATUS
  // --------------------------------------------------

  const loadStatus = async () => {
    try {
      const result = await getFollowshipStatus(
        user._id,
        userProfile._id
      );

      setStatus(result?.status || "Follow");
    } catch (error) {
      console.error("FollowButton status error:", error);
      setStatus("Follow");
    }
  };

  useEffect(() => {
    if (!user?._id || !userProfile?._id) return;
    loadStatus();
  }, [user?._id, userProfile?._id]);

  // --------------------------------------------------
  // ACTIONS
  // --------------------------------------------------

  const handleFollowing = async () => {
    await addFollowing(
      user._id,
      userProfile._id,
      setUserFollowings
    );

    setStatus("Following");
  };

  const handleUnFollowing = async () => {
    await unFollowings(
      user._id,
      userProfile._id,
      setUserFollowings
    );

    setStatus("Follow");
  };

  const handleRequest = () => {
    if (status === "Follow") {
      handleFollowing();
    } else if (status === "Following") {
      handleUnFollowing();
    }
  };

  // --------------------------------------------------
  // STATE CONFIG
  // --------------------------------------------------

  const stateConfig = {
    Following: {
      label: "Following",
      subtitle: "Stay connected",
      icon: "account-plus-outline",
      accent: "#83B8D8",
      text: "#D9EDFA",
      background: "#14212B",
      border: "rgba(105,169,205,0.42)",
      curve: "#83B8D8",
      shadow: "#315E78",
    },
  
    Follow: {
      label: "Follow",
      subtitle: "Stay connected",
      icon: "account-check-outline",
      accent: "#B8CDE0",
      text: "#E5EDF5",
      background: "#1A2029",
      border: "rgba(158,184,210,0.32)",
      curve: "#A9C4DD",
      shadow: "#455B70",
    },
  };

  const current = stateConfig[status] || stateConfig.Follow;

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <View
      style={{
        flex: 1,
        minWidth: 0,
        position: "relative",
      }}
    >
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
        {/* SUBTLE TOP REFLECTION */}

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

        {/* <FollowDecoration /> */}

        <TouchableOpacity
          onPress={handleRequest}
          activeOpacity={0.78}
          disabled={!status}
          style={{
            flex: 1,
            // minHeight: scale(63),
            flexDirection: "row",
            alignItems: "center",
            paddingLeft: spacing(9),
            paddingRight: spacing(6),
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
          >
            <MaterialCommunityIcons
              name={current.icon}
              size={scale(19)}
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
              adjustsFontSizeToFit
              minimumFontScale={0.75}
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
      </View>
    </View>
  );
}
