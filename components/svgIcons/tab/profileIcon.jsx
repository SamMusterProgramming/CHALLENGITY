
import React from "react";
import Svg, { Circle, Path } from "react-native-svg";

const GOLD = "#E8B95A";

const ProfileIcon = ({ size = 36, color = GOLD, strokeWidth = 1.7 }) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 28 24"
      fill="none"
    >
      {/* Head */}
      <Circle
        cx="14"
        cy="7"
        r="4.2"
        stroke={color}
        strokeWidth={strokeWidth}
      />

      {/* Shoulders and upper body */}
      <Path
        d="M4 21C4.7 15.9 8.5 13 14 13C19.5 13 23.3 15.9 24 21"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default ProfileIcon;
