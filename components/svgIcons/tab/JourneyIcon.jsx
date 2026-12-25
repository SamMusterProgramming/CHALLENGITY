import React from "react";
import Svg, { Path, Line } from "react-native-svg";

const GOLD = "#E8B95A";

const JourneyIcon = ({
  size = 36,
  color = GOLD,
  strokeWidth = 1.7,
}) => {
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 28 28"
      fill="none"
    >
      {/* Open book */}
      <Path
        d="M14 7.2C11.5 5.5 7.5 5 3.5 6.2V21C7.5 19.8 11.5 20.3 14 22.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      <Path
        d="M14 7.2C16.5 5.5 20.5 5 24.5 6.2V21C20.5 19.8 16.5 20.3 14 22.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Center fold */}
      <Path
        d="M14 7.2V22.5"
        stroke={color}
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />

      {/* Page details */}
      <Path
        d="M6.5 10.2C8.5 9.8 10.5 10 12 10.8M6.5 14C8.5 13.6 10.5 13.8 12 14.6M21.5 10.2C19.5 9.8 17.5 10 16 10.8M21.5 14C19.5 13.6 17.5 13.8 16 14.6"
        stroke={color}
        strokeWidth={strokeWidth * 0.8}
        strokeLinecap="round"
      />
    </Svg>
  );
};

export default JourneyIcon;
