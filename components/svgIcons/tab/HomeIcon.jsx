
import React from "react";
import Svg, { Path } from "react-native-svg";

const GOLD = "#E8B95A";

const HomeIcon = ({ size = 36, color = GOLD, strokeWidth = 1.7 }) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 28 24"
      fill="none"
    >
      <Path
        d="M1.8 10.5L14 2.5L26.2 10.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M4.2 9.5V20C4.2 20.55 4.65 21 5.2 21H22.8C23.35 21 23.8 20.55 23.8 20V9.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M10.5 21V14.5C10.5 13.95 10.95 13.5 11.5 13.5H16.5C17.05 13.5 17.5 13.95 17.5 14.5V21"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </Svg>
  );
};

export default HomeIcon;
