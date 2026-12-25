
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
  } from "react";
  
  import {
    View,
    Text,
    Animated,
    Pressable,
  } from "react-native";
  
  import { LinearGradient } from "expo-linear-gradient";
  import { MaterialCommunityIcons } from "@expo/vector-icons";
  
  import { getTimeLapse } from "../../../helper";
  import { useGlobalContext } from "../../../context/GlobalProvider";
  
  import PerformancePlayerSlot from "./performancePlayerSlot";
import VoteButton from "../custom/VoteButton";
import { voteForContestant } from "../../../apiCalls/stages";
  
  const COLORS = {
    gold: "#E7CB83",
    white: "#FFFFFF",
    muted: "rgba(255,255,255,0.55)",
    dark: "#080D15",
  };
  
  const getVideoUri = (item) =>
    item?.video?.cdnUrl || item?.video?.signedUrl || null;
  
  export default function CentralContestantPlayer({
    data = [],
    stage,
    width,
    height,
    isPlaying = true,
    setIsPlaying,
    updatePerformanceIndex,
    selectedContestant,
    setSelectedContestant,
    scrollToIndex,
    menuOpen,
    volume = 1,
  }) {
    const flatList = useRef(null);
    const scrollX = useRef(new Animated.Value(0)).current;
    const activeIndexRef = useRef(0);
  
    const [activeIndex, setActiveIndex] = useState(0);
  
    const { colorTheme, scale, spacing } = useGlobalContext();

   
    const performances = useMemo(() => {
      return [...(data || [])].sort(
        (a, b) =>
          new Date(b?.date || 0).getTime() -
          new Date(a?.date || 0).getTime()
      );
    }, [data]);
  
    const total = performances.length;
  
    const safeActiveIndex = Math.min(
      Math.max(activeIndex, 0),
      Math.max(total - 1, 0)
    );
  
    const activePerformance = performances[safeActiveIndex];
  
    // Keep the active index ref synchronized.
    const changeActiveIndex = useCallback((index) => {
      activeIndexRef.current = index;
      setActiveIndex(index);
    }, []);
  
    // Reset carousel when contestant changes.
    useEffect(() => {
      changeActiveIndex(0);
  
      flatList.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    }, [selectedContestant?._id, changeActiveIndex]);
  
    // Handle external performance selection.
    useEffect(() => {
      if (
        scrollToIndex == null ||
        scrollToIndex < 0 ||
        scrollToIndex >= total
      ) {
        return;
      }
  
      changeActiveIndex(scrollToIndex);
  
      flatList.current?.scrollToOffset({
        offset: width * scrollToIndex,
        animated: false,
      });
    }, [scrollToIndex, total, width, changeActiveIndex]);
  
    // Change performance after swipe.
    const handleIndexChange = useCallback(
      (nextIndex) => {
        if (
          nextIndex < 0 ||
          nextIndex >= total ||
          nextIndex === activeIndexRef.current
        ) {
          return;
        }
  
        changeActiveIndex(nextIndex);
  
        updatePerformanceIndex?.(
          selectedContestant?._id,
          nextIndex
        );
      },
      [
        total,
        changeActiveIndex,
        updatePerformanceIndex,
        selectedContestant,
      ]
    );
  
    const handleMomentumEnd = useCallback(
      (event) => {
        if (!width) return;
        const nextIndex = Math.round(
          event.nativeEvent.contentOffset.x / width
        );
  
        handleIndexChange(nextIndex);
      },
      [width, handleIndexChange]
    );

    
  
    // Called when the active video reaches its end.
    const handlePlaybackEnd = useCallback(() => {
      if (!total) return;
    
      const currentIndex = activeIndexRef.current;
    
      // Last performance of this contestant
      if (currentIndex === total - 1) {
        const contestants = stage?.contestants || [];
    
        const currentContestantIndex = contestants.findIndex(
          (contestant) =>
            String(contestant._id) === String(selectedContestant?._id)
        );
    
        if (currentContestantIndex === -1) return false;
      
        const nextContestant =
          contestants[(currentContestantIndex + 1) % contestants.length];
        if (nextContestant) {
          setSelectedContestant(nextContestant);
          return true;
        }
    
        return false;
      }
    
      // Continue to the next performance
      const nextIndex = currentIndex + 1;
    
      changeActiveIndex(nextIndex);
    
      updatePerformanceIndex?.(selectedContestant?._id, nextIndex);
    
      flatList.current?.scrollToOffset({
        offset: width * nextIndex,
        animated: false,
      });
    
      return true;
    }, [
      total,
      width,
      changeActiveIndex,
      updatePerformanceIndex,
      selectedContestant,
      stage?.contestants,
      setSelectedContestant,
    ]);



  
    // Parent owns playback state.
    const togglePlayback = useCallback(() => {
      setIsPlaying?.(!isPlaying);
    }, [isPlaying, setIsPlaying]);

  
    if (!total || !width || !height) {
      return null;
    }
  
    return (
      <View
        style={{
          width,
          height,
          backgroundColor: "#000",
          overflow: "hidden",
        }}
      >
        <Animated.FlatList
          ref={flatList}
          data={performances}
          horizontal
          pagingEnabled
          bounces={false}
          overScrollMode="never"
          showsHorizontalScrollIndicator={false}
          scrollEventThrottle={16}
          keyExtractor={(item, index) =>
            item?.video?.fileId || String(index)
          }
          getItemLayout={(_, index) => ({
            length: width,
            offset: width * index,
            index,
          })}
          onScroll={Animated.event(
            [
              {
                nativeEvent: {
                  contentOffset: { x: scrollX },
                },
              },
            ],
            { useNativeDriver: true }
          )}
          onMomentumScrollEnd={handleMomentumEnd}
          onScrollToIndexFailed={({ index }) => {
            flatList.current?.scrollToOffset({
              offset: width * index,
              animated: false,
            });
          }}
          renderItem={({ item, index }) => {
            const active = index === safeActiveIndex;
            const uri = getVideoUri(item);
  
            const opacity = scrollX.interpolate({
              inputRange: [
                (index - 1) * width,
                index * width,
                (index + 1) * width,
              ],
              outputRange: [0.45, 1, 0.45],
              extrapolate: "clamp",
            });
  
            return (
              <Animated.View
                style={{
                  width,
                  height,
                  opacity,
                  backgroundColor: "#000",
                }}
              >
                {active && uri && (
                  <PerformancePlayerSlot
                    key={`${index}-${uri}`}
                    uri={uri}
                    // volume={volume}
                    isPlaying={isPlaying}
                    onPlaybackEnd={handlePlaybackEnd}
                  />
                )}
  
                {!isPlaying && (
                <LinearGradient
                    pointerEvents="none"
                    colors={["transparent", "rgba(0,0,0,1)"]}
                    style={{
                      position: "absolute",
                      bottom: 0,
                      alignSelf: "center",
                      width,
                      height: height / 1,
                      borderRadius: 0,
                    }}
                />
                )}
                  
                {!isPlaying && (
                <LinearGradient
                    colors={[
                      "rgba(0, 0, 0, 0.95)",
                      "rgba(0, 0, 0, 0.85)",
                      "rgba(0, 0, 0, 0.45)",
                      "rgba(0, 0, 0, 0)",
                    ]}
                    locations={[0, 0.35, 0.65, 1]}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      height: height/3,
                      zIndex: 20,
                    }}
                    pointerEvents="none"
                />
                )}

  
                {/* PLAY / PAUSE */}
                {active && (
                  <Pressable
                    onPress={togglePlayback}
                    style={{
                      position: "absolute",
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      zIndex: 5,
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <View
                    style={{
                      marginBottom: height/7,
                      borderRadius: 999,
                      backgroundColor : "rgba(255,255,255,0.15)"
                    }} 
                    className = "p-1"
                    >
                    {!isPlaying && (
                      <MaterialCommunityIcons
                        name="play"
                        size={38}
                        color={"white"}
                        style ={{
                          color : "rgba(255,255,255, 0.6)",
                        }}
                      />
                    )}
                    </View>
                  </Pressable>
                )}
              </Animated.View>
            );
          }}
        />
  
        {/* PERFORMANCE INFORMATION */}
        {activePerformance && !isPlaying && !menuOpen &&(
          <View
            pointerEvents="box-none"
            style={{
              position: "absolute",
              bottom: scale(190),
              left: 22,
              right: 22,
              zIndex: 50,
            }}
          >
  
            <View
              style={{
                marginTop: 12,
              }}
              className="flex-row justify-between items-center"
            >
              <View className="w-[20%] flex-row gap-2">
                <Text
                  style={{
                    color: "white",
                    fontSize: scale(8.5),
                    fontWeight : "900"
                  }}
                >
                  {safeActiveIndex + 1} OF {total}
                </Text>
              </View>
  
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  gap: 7,
                }}
              >
                {performances.map((item, index) => {
                  const active = index === safeActiveIndex;
  
                  return (
                    <Pressable
                      key={item?.video?.fileId || String(index)}
                      onPress={() => {
                        flatList.current?.scrollToIndex({
                          index,
                          animated: true,
                        });
                      }}
                      hitSlop={8}
                      style={{
                        width: active ? 7 : 7,
                        height: 7,
                        borderRadius: 10,
                        backgroundColor: active
                          ? COLORS.gold
                          : "rgba(255,255,255,0.38)",
                      }}
                    />
                  );
                })}
              </View>
  
              <View className="flex-row w-[20%] justify-end gap- 2">
                {/* <Text
                  style={{
                    color: COLORS.muted,
                    fontSize: 10,
                  }}
                >
                  {safeActiveIndex === total - 1
                    ? " · Previous"
                    : safeActiveIndex === 0
                    ? " · Latest"
                    : " · Previous "}
                </Text> */}
  
                <Text
                  style={{
                    color: COLORS.white,
                    fontSize: scale(8.5),
                    fontWeight : "900"
                  }}
                  className = "uppercase"
                >
                  {activePerformance.date
                    ? `${getTimeLapse(activePerformance.date)} ago`
                    : ""}
                </Text>
              </View>
            </View>
          </View>
        )}
      </View>
    );
  }
  