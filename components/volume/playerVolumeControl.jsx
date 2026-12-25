
import React, { useEffect, useRef, useState } from "react";
import {
  PanResponder,
  Pressable,
  Text,
  View,
} from "react-native";
import { useGlobalContext } from "../../context/GlobalProvider";

const clamp = (value) => Math.max(0, Math.min(1, value));

export default function PlayerVolumeControl({ player , visible = false }) {

  const {scale,spacing} = useGlobalContext()
  const [isOpen, setIsOpen] = useState(false);
  const [volume, setVolume] = useState(1);

  const sliderHeight = useRef(135);
  const volumeRef = useRef(1);

  useEffect(() => {
    if (!player) return;

    const currentVolume = clamp(player.volume ?? 1);

    volumeRef.current = currentVolume;
    setVolume(currentVolume);
  }, [player]);

  const changeVolume = (value) => {
    const nextVolume = clamp(value);

    volumeRef.current = nextVolume;
    setVolume(nextVolume);

    if (player) {
      player.volume = nextVolume;
      player.muted = false;
    }
  };

  const updateFromTouch = (event) => {
    const y = event.nativeEvent.locationY;
    const height = sliderHeight.current;

    changeVolume(1 - y / height);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: updateFromTouch,
      onPanResponderMove: updateFromTouch,
    })
  ).current;

  if(!visible) return ; 

  return (
    <View
      style={{
        position: "relative",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      {isOpen && (
        <View
          style={{
            position: "absolute",
            bottom: spacing(50),
            width: scale(30),
            height: scale(100),
            paddingVertical: 12,
            borderRadius: 30,
            backgroundColor: "rgba(0,0,0,0.14)",
            // borderWidth: 1,
            // borderColor: "rgba(212,175,55,0.35)",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 1000,
            elevation: 1000,
          }}
        >
          <View
            {...panResponder.panHandlers}
            onLayout={(event) => {
              sliderHeight.current = event.nativeEvent.layout.height;
            }}
            style={{
              width: 38,
              height: scale(80),
              alignItems: "center",
              justifyContent: "flex-end",
            }}
          >
            {/* Background rail */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                width: 5,
                height: "100%",
                borderRadius: 5,
                backgroundColor: "#c0c0c0",
              }}
            />

            {/* Gold volume fill */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                bottom: 0,
                width: 5,
                height: `${volume * 100}%`,
                borderRadius: 5,
                backgroundColor: "#fff",
              }}
            />

            {/* Slider thumb */}
            <View
              pointerEvents="none"
              style={{
                position: "absolute",
                bottom: `${volume * 100}%`,
                marginBottom: -7,
                width: 16,
                height: 16,
                borderRadius: 8,
                backgroundColor: "#Fff",
                // borderWidth: 2,
                // borderColor: "#171717",
              }}
            />
          </View>

        </View>
      )}

      {/* Speaker button */}
      <Pressable
        onPress={() => setIsOpen((previous) => !previous)}
        hitSlop={10}
        style={{
        //   width: scale(30),
        //   height: scale(30),
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(0,0,0,0.24)",
          borderRadius: 999,
        }}
        className = "p-2"
      >
        <Text
          style={{
            color: "#fff",
            fontSize: scale(20),
            transform: [{ rotate: "-90deg" }],
          }}
        >
          {volume === 0 ? "◖×" : "◖))"}
        </Text>
      </Pressable>
    </View>
  );
}
