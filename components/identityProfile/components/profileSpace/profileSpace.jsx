

import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Pressable,
  Animated,
  Easing,
} from "react-native";
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";

import { useGlobalContext } from "../../../../context/GlobalProvider";
import { useProfileSpace } from "../context/ProfileSpaceContext";

const CrownIcon = ({ size = 30, color = "#FFE0A0" }) => (
  <Svg width={size} height={size} viewBox="0 0 32 32" fill="none">
    <Path
      d="M4 10L10 15L16 5L22 15L28 10L25 25H7L4 10Z"
      fill={color}
      stroke={color}
      strokeWidth="1.2"
      strokeLinejoin="round"
    />
    <Path
      d="M8 28H24"
      stroke={color}
      strokeWidth="1.8"
      strokeLinecap="round"
    />
    <Circle cx="4" cy="9" r="2.2" fill={color} />
    <Circle cx="16" cy="4" r="2.2" fill={color} />
    <Circle cx="28" cy="9" r="2.2" fill={color} />
  </Svg>
);

const PeopleIcon = ({ size = 30, color = "#A0A0A6" }) => (
  <Svg width={size} height={size} viewBox="0 0 36 32" fill="none">
    <Circle cx="18" cy="7" r="5.5" fill={color} />
    <Circle cx="7" cy="12" r="4.5" fill={color} />
    <Circle cx="29" cy="12" r="4.5" fill={color} />
    <Path
      d="M9 28V25C9 19.8 12.8 16 18 16C23.2 16 27 19.8 27 25V28H9Z"
      fill={color}
    />
    <Path
      d="M1 27V24C1 20.2 3.2 17.5 7 17.5C8.6 17.5 9.9 18 11 19"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <Path
      d="M35 27V24C35 20.2 32.8 17.5 29 17.5C27.4 17.5 26.1 18 25 19"
      stroke={color}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
  </Svg>
);

export default function ProfileSpace() {
  const { scale, spacing } = useGlobalContext();
  const { activeSpace, changeSpace } = useProfileSpace();

  const isLegacy = activeSpace === "legacy";

  const legacyOpacity = useRef(new Animated.Value(1)).current;
  const circleOpacity = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(legacyOpacity, {
        toValue: isLegacy ? 1 : 0.65,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(circleOpacity, {
        toValue: isLegacy ? 0.65 : 1,
        duration: 300,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: true,
      }),
    ]).start();
  }, [isLegacy, legacyOpacity, circleOpacity]);

  const gold = "#E8B95A";
  const brightGold = "#FFE3A3";
  const muted = "#A0A0A6";

  const selectedTextStyle = {
    color: brightGold,
    textShadowColor: "rgba(255, 190, 90, 0.65)",
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: scale(8),
  };

  return (
    <View
      className="w-[95%] self-center"
      style={{
        paddingVertical: spacing(16),
      }}
    >
      <View
        style={{
          height: scale(70),
          borderRadius: scale(35),
          shadowColor: "#D99A42",
          shadowOffset: { width: 0, height: scale(4) },
          shadowOpacity: 0.24,
          shadowRadius: scale(11),
          elevation: 8,
        }}
      >
        <View
          style={{
            flex: 1,
            borderRadius: scale(30),
            overflow: "hidden",
            backgroundColor: "#111115",
            borderWidth: 1,
            borderColor: "#494347",
          }}
        >
          <Svg
            width="100%"
            height="100%"
            viewBox="0 0 400 70"
            preserveAspectRatio="none"
            style={{
              position: "absolute",
              top: 0,
              left: 0,
            }}
          >
            <Defs>
              {/* Slightly brighter inactive background */}
              <LinearGradient
                id="baseGradient"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <Stop offset="0" stopColor="#302E35" />
                <Stop offset="0.48" stopColor="#1C1B21" />
                <Stop offset="1" stopColor="#26242B" />
              </LinearGradient>

              {/* Subtle glossy highlight on the background */}
              <LinearGradient
                id="mutedShine"
                x1="0"
                y1="0"
                x2="0"
                y2="1"
              >
                <Stop
                  offset="0"
                  stopColor="#FFFFFF"
                  stopOpacity="0.11"
                />
                <Stop
                  offset="0.45"
                  stopColor="#FFFFFF"
                  stopOpacity="0.025"
                />
                <Stop
                  offset="1"
                  stopColor="#FFFFFF"
                  stopOpacity="0"
                />
              </LinearGradient>

              <LinearGradient
                id="goldGradient"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <Stop offset="0" stopColor="#75552E" />
                <Stop offset="0.45" stopColor="#332416" />
                <Stop offset="1" stopColor="#171411" />
              </LinearGradient>

              <LinearGradient
                id="goldEdge"
                x1="0"
                y1="0"
                x2="1"
                y2="1"
              >
                <Stop offset="0" stopColor="#FFF0C2" />
                <Stop offset="0.22" stopColor="#FFD77F" />
                <Stop offset="0.55" stopColor="#C58A3D" />
                <Stop offset="0.82" stopColor="#FFE4A0" />
                <Stop offset="1" stopColor="#B77A32" />
              </LinearGradient>
            </Defs>

            <Path
              d="M0 0H400V70H0Z"
              fill="url(#baseGradient)"
            />

            <Path
              d="M0 0H400V70H0Z"
              fill="url(#mutedShine)"
            />

            {isLegacy ? (
              <Path
                d="
                  M35 0
                  H200
                  C224 0 224 15 200 35
                  C176 55 176 70 200 70
                  H35
                  C16 70 0 54 0 35
                  C0 16 16 0 35 0
                  Z
                "
                fill="url(#goldGradient)"
                stroke="url(#goldEdge)"
                strokeWidth="1.6"
              />
            ) : (
              <Path
                d="
                  M365 0
                  H200
                  C176 0 176 15 200 35
                  C224 55 224 70 200 70
                  H365
                  C384 70 400 54 400 35
                  C400 16 384 0 365 0
                  Z
                "
                fill="url(#goldGradient)"
                stroke="url(#goldEdge)"
                strokeWidth="1.6"
              />
            )}
          </Svg>

          {/* Legacy */}
          <Pressable
            onPress={() => changeSpace("legacy")}
            style={{
              position: "absolute",
              left: 0,
              top: 0,
              bottom: 0,
              width: "54%",
              justifyContent: "center",
              zIndex: 2,
            }}
          >
            <Animated.View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingLeft: "8%",
                opacity: legacyOpacity,
              }}
            >
              <View
                style={{
                  width: scale(40),
                  height: scale(40),
                  borderRadius: scale(20),
                  borderWidth: 1.2,
                  borderColor: isLegacy
                    ? "#E8BD70"
                    : "rgba(160,160,166,0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255,255,255,0.025)",
                  shadowColor: isLegacy ? gold : "transparent",
                  shadowOpacity: isLegacy ? 0.5 : 0,
                  shadowRadius: scale(7),
                }}
              >
                <CrownIcon
                  size={scale(27)}
                  color={isLegacy ? brightGold : muted}
                />
              </View>

              <View style={{ flex: 1, marginLeft: spacing(9) }}>
                <Text
                  numberOfLines={1}
                  style={[
                    {
                      fontSize: scale(14),
                      fontWeight: "800",
                      letterSpacing: 1.4,
                    },
                    isLegacy ? selectedTextStyle : { color: muted },
                  ]}
                >
                  LEGACY
                </Text>

                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    color: isLegacy ? "#F4CB83" : "#85858B",
                    fontSize: scale(7.5),
                    fontWeight: "700",
                    letterSpacing: 0.25,
                    marginTop: spacing(3),
                    ...(isLegacy
                      ? {
                          textShadowColor: "rgba(255,190,90,0.45)",
                          textShadowRadius: scale(5),
                        }
                      : {}),
                  }}
                >
                  ARENAS · STAGES
                </Text>
              </View>
            </Animated.View>
          </Pressable>

          {/* Circle */}
          <Pressable
            onPress={() => changeSpace("circle")}
            style={{
              position: "absolute",
              right: 0,
              top: 0,
              bottom: 0,
              width: "45%",
              justifyContent: "center",
              zIndex: 2,
            }}
          >
            <Animated.View
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingLeft: "5%",
                paddingRight: "5%",
                opacity: circleOpacity,
              }}
            >
              <View
                style={{
                  width: scale(40),
                  height: scale(40),
                  borderRadius: scale(20),
                  borderWidth: 1.2,
                  borderColor: !isLegacy
                    ? "#E8BD70"
                    : "rgba(160,160,166,0.3)",
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: "rgba(255,255,255,0.025)",
                  shadowColor: !isLegacy ? gold : "transparent",
                  shadowOpacity: !isLegacy ? 0.5 : 0,
                  shadowRadius: scale(7),
                }}
              >
                <PeopleIcon
                  size={scale(27)}
                  color={!isLegacy ? brightGold : muted}
                />
              </View>

              <View style={{ flex: 1, marginLeft: spacing(8) }}>
                <Text
                  numberOfLines={1}
                  style={[
                    {
                      fontSize: scale(14),
                      fontWeight: "800",
                      letterSpacing: 1.4,
                    },
                    !isLegacy ? selectedTextStyle : { color: muted },
                  ]}
                >
                  CIRCLE
                </Text>

                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  style={{
                    color: !isLegacy ? "#F4CB83" : "#85858B",
                    fontSize: scale(7.5),
                    fontWeight: "700",
                    letterSpacing: 0.2,
                    marginTop: spacing(3),
                    ...(!isLegacy
                      ? {
                          textShadowColor: "rgba(255,190,90,0.45)",
                          textShadowRadius: scale(5),
                        }
                      : {}),
                  }}
                >
                  FRIENDS · FOLLOWERS
                </Text>
              </View>
            </Animated.View>
          </Pressable>

   
        </View>
      </View>
    </View>
  );
}
