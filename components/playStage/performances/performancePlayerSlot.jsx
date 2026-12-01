
import React, { useEffect } from "react";
import { View } from "react-native";
import { useVideoPlayer, VideoView } from "expo-video";
import ProgresssBarVideo from "../custom/ProgresssBarVideo";
import { useGlobalContext } from "../../../context/GlobalProvider";
import PlayerVolumeControl from "../../volume/playerVolumeControl";

export default function PerformancePlayerSlot({
  uri,
  isPlaying = true,
  onPlaybackEnd,
}) {

  const volume = 0.2
  const {scale, spacing} = useGlobalContext()
  const player = useVideoPlayer(
    uri ? { uri } : null,
    (instance) => {
      instance.loop = false;
      instance.muted = false;
      instance.volume = volume;
      instance.timeUpdateEventInterval = 0.25;
    }
  );

  useEffect(() => {
    try {
      player.volume = volume;
      player.muted = false;
    } catch (error) {
      console.warn("Player settings error:", error);
    }
  }, [player, volume]);

  useEffect(() => {
    try {
      if (isPlaying && uri) {
        player.play();
      } else {
        player.pause();
      }
    } catch (error) {
      console.warn("Playback control error:", error);
    }
  }, [player, isPlaying, uri]);

  // Listen for the video finishing.
  useEffect(() => {
    const subscription = player.addListener(
      "playToEnd",
      () => {
        onPlaybackEnd?.();
      }
    );

    return () => subscription.remove();
  }, [player, onPlaybackEnd]);

  return (
    <View
      style={{
        width: "100%",
        height: "100%",
        backgroundColor: "#000",
      }}
    >
      <VideoView
        player={player}
        style={{
          width: "100%",
          height: "100%",
        }}
        contentFit="cover"
        nativeControls={false}
        allowsPictureInPicture={false}
      />

      <View 
      style ={{
        bottom : scale(82),
        paddingHorizontal :scale(10)
      }}
      className="absolute items-end opacity-100 z-50 w-full bottom-28">
        <View
        style = {{
          marginBottom : spacing(20)
        }}>
           <PlayerVolumeControl player={player} visible = {isPlaying} />
        </View>
        <ProgresssBarVideo player={player} visible={isPlaying} />
      </View>

    </View>
  );
}
