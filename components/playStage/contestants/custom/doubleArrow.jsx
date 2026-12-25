import React from "react";
import Svg, { Path } from "react-native-svg";

export default function DoubleArrow({
  height = 72,
  width = 26,
  color = "#C9B58A",
  direction = "left",
  strokeWidth = 1.35,
}) {
  const isLeft = direction === "left";

  const firstPath = isLeft
    ? "M16 13 L6 36 L16 59"
    : "M10 13 L20 36 L10 59";

  const secondPath = isLeft
    ? "M23 13 L13 36 L23 59"
    : "M3 13 L13 36 L3 59";

  // Keep the bar separate from the arrow.
  const barX = isLeft ? 26 : 0;

  return (
    <Svg
      width={width}
      height={height}
      viewBox="0 0 26 72"
      fill="none"
    >
      {/* Separate vertical accent bar */}
      {/* <Path
        d={`M${barX} 17 L${barX} 55`}
        stroke={color}
        strokeWidth={1}
        strokeLinecap="round"
        opacity={0.55}
      /> */}

      {/* Secondary chevron */}
      <Path
        d={secondPath}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />

      {/* Primary chevron */}
      <Path
        d={firstPath}
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
        opacity={0.9}
      />
    </Svg>
  );
}