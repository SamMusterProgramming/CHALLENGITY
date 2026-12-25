
import React from "react";
import Svg, { Path, Circle } from "react-native-svg";

const GOLD = "#E8B95A";

const DiscoveryIcon = ({ size = 36, color = GOLD, strokeWidth = 1.6 }) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 28 24"
      fill="none"
    >
      {/* Gem outline */}
      <Path
        d="M2 8L6.5 2.5H21.5L26 8L14 22L2 8Z"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinejoin="round"
      />

      {/* Faceted details */}
      <Path
        d="M2 8H26M6.5 2.5L9 8L14 22L19 8L21.5 2.5M9 8L12 2.5M19 8L16 2.5"
        stroke={color}
        strokeWidth={1.15}
        strokeLinejoin="round"
        opacity={0.8}
      />

      {/* Subtle center highlight */}
      <Circle cx="14" cy="8" r="1.1" fill={color} />
    </Svg>
  );
};

export default DiscoveryIcon;



