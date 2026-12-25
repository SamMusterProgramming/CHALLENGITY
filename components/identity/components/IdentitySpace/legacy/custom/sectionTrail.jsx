
import React from "react";
import Svg, {
  Path,
  Circle,
  Defs,
  LinearGradient,
  Stop,
} from "react-native-svg";
import { View } from "react-native";

const GOLD = "#E8B95A";
const CHAMPAGNE = "#F0CB83";

const SectionTrail = ({ type = "arena", style }) => {
  const renderEndIcon = () => {
    switch (type) {
      case "stage":
        return (
          <>
            <Path
              d="M273 5 H269 V9 C269 12 271 14 275 14
                 M287 5 H291 V9 C291 12 289 14 285 14"
              stroke="#D9AC62"
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M273 4 H287 L285 11
                 C284 14 282 15 280 15
                 C278 15 276 14 275 11 Z"
              stroke={CHAMPAGNE}
              strokeWidth="1.6"
              fill="rgba(232,185,90,0.12)"
              strokeLinejoin="round"
            />
            <Path
              d="M280 15 V19 M276 19 H284 M274 22 H286"
              stroke={GOLD}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </>
        );

      case "performance":
        return (
          <>
            <Path
              d="M283 4 V16.5
                 C283 19 280.5 21 278 21
                 C275.8 21 274 19.8 274 18
                 C274 16 276 14.5 279 14.5
                 C280.5 14.5 281.8 15 283 16"
              stroke={CHAMPAGNE}
              strokeWidth="1.7"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M283 4 L290 2 V14"
              stroke={GOLD}
              strokeWidth="1.7"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
            <Path
              d="M290 14 C290 16.5 287.5 18 285 18"
              stroke={GOLD}
              strokeWidth="1.5"
              fill="none"
              strokeLinecap="round"
            />
          </>
        );

      case "journey":
        return (
          <>
            <Path
              d="M280 3 C275.5 3 272 6.5 272 11
                 C272 16 280 22 280 22
                 C280 22 288 16 288 11
                 C288 6.5 284.5 3 280 3 Z"
              stroke={CHAMPAGNE}
              strokeWidth="1.5"
              fill="rgba(232,185,90,0.1)"
            />
            <Circle
              cx="280"
              cy="11"
              r="2.5"
              stroke={GOLD}
              strokeWidth="1.3"
              fill="none"
            />
          </>
        );

      case "discovery":
        return (
          <>
            <Path
              d="M280 2 L283.5 9 L291 12 L283.5 15
                 L280 22 L276.5 15 L269 12
                 L276.5 9 Z"
              stroke={CHAMPAGNE}
              strokeWidth="1.4"
              fill="rgba(232,185,90,0.12)"
              strokeLinejoin="round"
            />
            <Circle cx="280" cy="12" r="1.6" fill={GOLD} />
          </>
        );

      case "friends":
        return (
          <>
            <Circle
              cx="275"
              cy="8"
              r="3.2"
              stroke={CHAMPAGNE}
              strokeWidth="1.5"
              fill="rgba(232,185,90,0.1)"
            />
            <Circle
              cx="285"
              cy="8"
              r="3.2"
              stroke={CHAMPAGNE}
              strokeWidth="1.5"
              fill="rgba(232,185,90,0.1)"
            />
            <Path
              d="M268.5 20 C269 15.5 271.5 13.5 275 13.5
                 C278.5 13.5 281 15.5 281.5 20"
              stroke={GOLD}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M278.5 15 C280 13.9 282 13.5 285 13.5
                 C288.5 13.5 291 15.5 291.5 20"
              stroke={CHAMPAGNE}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
          </>
        );

      case "followers":
        return (
          <>
            <Circle
              cx="280"
              cy="7"
              r="3.8"
              stroke={CHAMPAGNE}
              strokeWidth="1.5"
              fill="rgba(232,185,90,0.1)"
            />
            <Path
              d="M271.5 21 C272 15.8 275 13.5 280 13.5
                 C285 13.5 288 15.8 288.5 21"
              stroke={GOLD}
              strokeWidth="1.7"
              fill="none"
              strokeLinecap="round"
            />
            <Circle cx="270" cy="11" r="1.5" fill={GOLD} />
            <Circle cx="290" cy="11" r="1.5" fill={GOLD} />
            <Path
              d="M267 16 C267.8 14.8 269 14.3 270.5 14.3
                 M289.5 14.3 C291 14.3 292.2 14.8 293 16"
              stroke={CHAMPAGNE}
              strokeWidth="1.3"
              fill="none"
              strokeLinecap="round"
            />
          </>
        );

      case "followings":
        return (
          <>
            <Circle
              cx="276"
              cy="7"
              r="3.6"
              stroke={CHAMPAGNE}
              strokeWidth="1.5"
              fill="rgba(232,185,90,0.1)"
            />
            <Path
              d="M268.5 20 C269 15.5 271.5 13.5 276 13.5
                 C279 13.5 281.5 15 282.5 18"
              stroke={GOLD}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
            />
            <Path
              d="M280 7 H291 M287 3 L291 7 L287 11"
              stroke={CHAMPAGNE}
              strokeWidth="1.6"
              fill="none"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </>
        );

      case "arena":
      default:
        return (
          <>
            <Path
              d="M270 20 V11
                 C270 5 274 2 280 2
                 C286 2 290 5 290 11 V20"
              stroke={CHAMPAGNE}
              strokeWidth="1.6"
              fill="rgba(232,185,90,0.08)"
              strokeLinecap="round"
            />
            <Path
              d="M267 20 H293"
              stroke={GOLD}
              strokeWidth="1.6"
              strokeLinecap="round"
            />
            <Path
              d="M275 17 V12 C275 9 277 7 280 7
                 C283 7 285 9 285 12 V17"
              stroke={GOLD}
              strokeWidth="1.2"
              fill="none"
              strokeLinecap="round"
            />
            <Circle cx="280" cy="12" r="1.3" fill={CHAMPAGNE} />
          </>
        );
    }
  };

  return (
    <View
      style={[
        {
          flex: 1,
          height: 26,
          justifyContent: "center",
          minWidth: 30,
        },
        style,
      ]}
    >
      <Svg
        width="100%"
        height="100%"
        viewBox="0 0 300 26"
        preserveAspectRatio="none"
      >
        <Defs>
          <LinearGradient
            id="sectionTrailGold"
            x1="0"
            y1="0"
            x2="300"
            y2="0"
            gradientUnits="userSpaceOnUse"
          >
            <Stop offset="0" stopColor="#A77A3D" stopOpacity="0.8" />
            <Stop offset="0.4" stopColor={GOLD} />
            <Stop offset="0.8" stopColor={CHAMPAGNE} />
            <Stop offset="1" stopColor="#C18B45" />
          </LinearGradient>
        </Defs>

        {/* Angled title connector and architectural line */}
        <Path
          d="M0 17 L13 8 H260"
          stroke="url(#sectionTrailGold)"
          strokeWidth="1.35"
          fill="none"
          strokeLinecap="round"
          strokeLinejoin="round"
        />

        {/* Fine lower shadow */}
        <Path
          d="M13 10 H260"
          stroke="#8C6535"
          strokeWidth="0.55"
          opacity="0.35"
          fill="none"
        />

        {/* Central diamond */}
        <Path
          d="M100 4.5 L103.5 8 L100 11.5 L96.5 8 Z"
          fill={CHAMPAGNE}
        />

        <Circle
          cx="100"
          cy="8"
          r="5"
          fill={GOLD}
          opacity="0.08"
        />

        {renderEndIcon()}
      </Svg>
    </View>
  );
};

export default SectionTrail;
