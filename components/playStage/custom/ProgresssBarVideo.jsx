
import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
} from "react-native";
import Slider from "@react-native-community/slider";
import { formatTime } from "../../../helper";
import { useGlobalContext } from "../../../context/GlobalProvider";

export default function ProgresssBarVideo({ player, visible }) {
  const [progress, setProgress] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [isSliding, setIsSliding] = useState(false);
  const { width } = useWindowDimensions();
  const {scale} = useGlobalContext()

  const sliderWidth = width/2;

  useEffect(() => {
    if (!player) return;

    const subscription = player.addListener("timeUpdate", () => {
      const duration = player.duration || 0;
      const current = player.currentTime || 0;

      setCurrentTime(current);

      if (duration > 0 && !isSliding) {
        setProgress(current / duration);
      }
    });

    return () => subscription?.remove();
  }, [player, isSliding]);

  if (!visible || !player) return null;

  const seekTo = (value) => {
    if (!player.duration) return;

    const nextProgress = Math.max(0, Math.min(1, value));
    const nextTime = nextProgress * player.duration;

    player.currentTime = nextTime;
    setProgress(nextProgress);
    setCurrentTime(nextTime);
  };

  return (
    <View className=" w-full flex-row justify-between items-center">
   

       <Text
        className="text-white  bg-[black]/30 rounded-full p-1 px-2  font-black"
        style={{ fontSize: scale(10) }}
      >
        {formatTime(currentTime * 1000)}
      </Text>

      <View style={{ width: sliderWidth, height: 30, justifyContent: "center" }}>
        {/* Track tap area */}
        <Pressable
          onPress={(event) => {
            const x = event.nativeEvent.locationX;
            seekTo(x / sliderWidth);
          }}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
            zIndex:50
          }}
        />
        <Slider
          style={{
            width: sliderWidth,
            height: 30,
            transform: [{ scaleY: 1.5 }],
          }}
          minimumValue={0}
          maximumValue={1}
          value={progress}
          minimumTrackTintColor="#FFFFFF"
          maximumTrackTintColor="gray"
          thumbTintColor="transparent"
          onSlidingStart={() => setIsSliding(true)}
          onValueChange={(value) => {
            setProgress(value);
            setCurrentTime(value * (player.duration || 0));
            player.currentTime = value * player.duration;
          }}
          onSlidingComplete={(value) => {
            seekTo(value);
            setIsSliding(false);
          }}
        />
      </View>

   
      <Text
        className="text-white  bg-[black]/30 rounded-full p-1 px-2   font-black"
        style={{ fontSize: scale(10) }}
      >
        {formatTime(player.duration * 1000)}
      </Text>

    </View>
  );
}
