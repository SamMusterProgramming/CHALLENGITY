
import React from "react";
import Svg, { Path, G } from "react-native-svg";

const GOLD = "rgb(212,175,30)";

export const NotificationIcon = ({
  size = 32,
  color = GOLD,
}) => {
  const stroke = {
    stroke: color,
    strokeWidth: 2,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    fill: "none",
    vectorEffect: "non-scaling-stroke",
  };

  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
    >
      <G transform="translate(-4.4 -3.8) scale(1.22 1.18)">

        {/* Bell body */}
        <Path
          d="
            M8.7 27.6
            C10.7 25.4 11.7 23.1 11.7 19.7
            V16.6
            C11.7 11.7 15 8.1 20 8.1
            C25 8.1 28.3 11.7 28.3 16.6
            V19.7
            C28.3 23.1 29.3 25.4 31.3 27.6
            C31.8 28.2 31.4 29.1 30.6 29.1
            H9.4
            C8.6 29.1 8.2 28.2 8.7 27.6
            Z
          "
          {...stroke}
        />

        {/* Inner bell contour */}
        <Path
          d="M15.1 13.1 C16.3 11.9 18 11.3 20 11.3"
          {...stroke}
          opacity={0.65}
        />

        {/* Top stem */}
        <Path d="M20 5.1 V7.1" {...stroke} />

        {/* Clapper */}
        <Path
          d="M16.3 32 C17.1 33.8 18.3 34.8 20 34.8 C21.7 34.8 22.9 33.8 23.7 32"
          {...stroke}
        />

      </G>
    </Svg>
  );
};

export default NotificationIcon;
