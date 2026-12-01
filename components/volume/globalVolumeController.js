
import React, { useEffect, useRef, useState } from "react";
import {
  Animated,
  PanResponder,
  Pressable,
  Text,
  View,
} from "react-native";
import { VolumeManager } from "react-native-volume-manager";

const clampVolume = (value) => Math.max(0, Math.min(1, value));

export default function GlobalVolumeController() {
  const [volume, setVolumeState] = useState(0);
  const [visible, setVisible] = useState(false);

  const volumeRef = useRef(0);
  const lastNonZeroVolume = useRef(0.5);
  const hideTimer = useRef(null);
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const railHeight = useRef(140);

  const updateVolume = (value) => {
    const nextVolume = clampVolume(value);

    volumeRef.current = nextVolume;
    setVolumeState(nextVolume);

    if (nextVolume > 0) {
      lastNonZeroVolume.current = nextVolume;
    }
  };

  const showController = () => {
    setVisible(true);

    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 160,
      useNativeDriver: true,
    }).start();

    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
    }

    hideTimer.current = setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 350,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (finished) {
          setVisible(false);
        }
      });
    }, 1500);
  };

  const changeVolume = async (value) => {
    const nextVolume = clampVolume(value);

    updateVolume(nextVolume);
    showController();

    try {
      await VolumeManager.setVolume(nextVolume, {
        type: "music",
        showUI: false,
        playSound: false,
      });
    } catch (error) {
      console.warn("System volume update failed:", error);
    }
  };

  const handleRailTouch = (event) => {
    const y = event.nativeEvent.locationY;
    const height = railHeight.current;

    const nextVolume = 1 - y / height;
    changeVolume(nextVolume);
  };

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onMoveShouldSetPanResponder: () => true,
      onPanResponderGrant: (event) => {
        const y = event.nativeEvent.locationY;
        const height = railHeight.current;
        changeVolume(1 - y / height);
      },
      onPanResponderMove: (event) => {
        const y = event.nativeEvent.locationY;
        const height = railHeight.current;
        changeVolume(1 - y / height);
      },
    })
  ).current;

  const toggleMute = () => {
    if (volumeRef.current > 0) {
      lastNonZeroVolume.current = volumeRef.current;
      changeVolume(0);
    } else {
      changeVolume(lastNonZeroVolume.current || 0.5);
    }
  };

  useEffect(() => {
    let subscription;
    let mounted = true;

    const setupVolumeController = async () => {
      try {
        const result = await VolumeManager.getVolume();

        if (mounted && typeof result?.volume === "number") {
          updateVolume(result.volume);
        }

        await VolumeManager.showNativeVolumeUI({ enabled: false });

        if (!mounted) return;

        subscription = VolumeManager.addVolumeListener((result) => {
          if (typeof result?.volume !== "number") return;

          // Only follow the media volume stream on Android.
          if (result.type && result.type !== "music") return;

          updateVolume(result.volume);
          showController();
        });
      } catch (error) {
        console.warn("Volume controller setup failed:", error);
      }
    };

    setupVolumeController();

    return () => {
      mounted = false;

      if (subscription) {
        subscription.remove();
      }

      if (hideTimer.current) {
        clearTimeout(hideTimer.current);
      }

      VolumeManager.showNativeVolumeUI({ enabled: true }).catch((error) => {
        console.warn("Could not restore native volume UI:", error);
      });
    };
  }, []);

  if (!visible) {
    return null;
  }

  const percentage = Math.round(volume * 100);

  return (
    <View
      pointerEvents="box-none"
      style={{
        position: "absolute",
        top: 105,
        right: 18,
        zIndex: 99999,
        elevation: 99999,
      }}
    >
      <Animated.View
        style={{
          opacity: fadeAnim,
          width: 66,
          height: 224,
          borderRadius: 34,
          backgroundColor: "rgba(12, 12, 12, 0.94)",
          borderWidth: 1,
          borderColor: "rgba(212, 175, 55, 0.35)",
          alignItems: "center",
          justifyContent: "space-between",
          paddingVertical: 13,
        }}
      >
        <Text
          style={{
            color: "#D4AF37",
            fontSize: 12,
            fontWeight: "600",
          }}
        >
          {percentage}%
        </Text>

        <View
          {...panResponder.panHandlers}
          onLayout={(event) => {
            railHeight.current = event.nativeEvent.layout.height;
          }}
          style={{
            width: 38,
            height: 140,
            justifyContent: "flex-end",
            alignItems: "center",
            paddingVertical: 2,
          }}
        >
          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              width: 5,
              height: "100%",
              borderRadius: 5,
              backgroundColor: "#383838",
            }}
          />

          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: 2,
              width: 5,
              height: `${volume * 100}%`,
              borderRadius: 5,
              backgroundColor: "#D4AF37",
            }}
          />

          <View
            pointerEvents="none"
            style={{
              position: "absolute",
              bottom: `${volume * 100}%`,
              marginBottom: -7,
              width: 17,
              height: 17,
              borderRadius: 9,
              backgroundColor: "#F3D77A",
              borderWidth: 2,
              borderColor: "#171717",
            }}
          />
        </View>

        <Pressable
          onPress={toggleMute}
          hitSlop={10}
          style={{
            width: 38,
            height: 32,
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <Text
            style={{
              color: "#D4AF37",
              fontSize: 22,
              fontWeight: "500",
            }}
          >
            {volume === 0 ? "×" : "◖))"}
          </Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}
