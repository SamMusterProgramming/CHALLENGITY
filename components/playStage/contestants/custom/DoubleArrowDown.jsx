
import React from "react";
import Svg, { Path } from "react-native-svg";

export default function DoubleArrowDown({
  width = 110,
  height = 34,
  color = "#C9B58A",
  strokeWidth = 1.5,
}) {
  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 110 34"
      fill="none"
    >
      {/* Secondary chevron */}
      <Path
        d="M5 5 L55 19 L105 5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />

      {/* Primary chevron */}
      <Path
        d="M5 14 L55 29 L105 14"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.95}
      />
    </Svg>
  );
}
