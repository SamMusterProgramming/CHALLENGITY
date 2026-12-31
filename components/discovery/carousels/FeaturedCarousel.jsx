
import React, { useEffect, useMemo, useRef, useState } from "react";

import {
  View,
  Text,
  FlatList,
  Dimensions,
  Pressable,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { useGlobalContext } from "../../../context/GlobalProvider";

import FeaturedCard from "../cards/FeaturedCard";
import { getRegionName } from "../../../helper";

export default function FeaturedCarousel({
  height,
  type = "global",
}) {
  const { width } = Dimensions.get("window");

  const {
    user,
    globalSpotlightPerformances,
    regionalSpotlightPerformances,
    localSpotlightPerformances,
    scale,
    spacing,
  } = useGlobalContext();

  const [currentIndex, setCurrentIndex] = useState(0);

  const flatListRef = useRef(null);

  const CARD_WIDTH = width - spacing(16);

  // --------------------------------------------------
  // SOURCE COLLECTION
  // --------------------------------------------------

  const performances = useMemo(() => {
    switch (type) {
      case "global":
        return globalSpotlightPerformances || [];

      case "regional":
        return regionalSpotlightPerformances || [];

      case "local":
        return localSpotlightPerformances || [];

      default:
        return [];
    }
  }, [
    type,
    globalSpotlightPerformances,
    regionalSpotlightPerformances,
    localSpotlightPerformances,
  ]);

  // Homepage always displays all talent types.
  const displayData = useMemo(
    () => performances.slice(0, 5),
    [performances]
  );

  const totalPages = displayData.length;

  // --------------------------------------------------
  // CONTENT
  // --------------------------------------------------

  const title =
    type === "global"
      ? "Global Spotlights"
      : type === "regional"
      ? "Regional Spotlights"
      : "Local Spotlights";

  const subTitle =
    type === "global"
      ? "Performances across the globe"
      : type === "regional"
      ? "Performances from your region"
      : "Performances near you";

  // --------------------------------------------------
  // OPEN PLAYER
  // --------------------------------------------------

  // const openPerformance = (selectedPerformance) => {
  //   if (!selectedPerformance?._id || !performances.length) {
  //     return;
  //   }

  //   router.push({
  //     pathname: "/arenaPerformancePlayer",
  //     params: {
  //       // Where the playback session originated.
  //       type,

  //       // The player uses this to position the FlatList.
  //       selectedPostId: selectedPerformance._id.toString(),

  //       // Preserve the original ranking order.
  //       arenaPosts: JSON.stringify(performances),

  //       // Homepage Spotlight is not tied to one arena.
  //       arena: JSON.stringify(null),

  //       // Session filters for future feed progression.
  //       countryCode: user?.country || "",
  //       regionCode: getRegionName(user?.country) || "",
  //       talentType: "all",
  //     },
  //   });
  // };

  const openPerformance = (selectedPerformance) => {
    if (!selectedPerformance?._id) return;
  
    const playbackSession = {
      type,
      selectedPostId: selectedPerformance._id.toString(),
      selectedPerformance,
      filters: {
        countryCode: user?.country || "US",
        talentType: null,
      },
      initialData: {
        performances: [],
        page: 1,
        hasMore: null,
      },
      source: {
        current: type,
      },
    };
  
    router.push({
      pathname: "/arenaPerformancePlayer",
      params: {
        playbackSession: JSON.stringify(playbackSession),
      },
    });
  };

  // --------------------------------------------------
  // RESET CAROUSEL POSITION
  // --------------------------------------------------

  useEffect(() => {
    setCurrentIndex(0);

    flatListRef.current?.scrollToOffset({
      offset: 0,
      animated: false,
    });
  }, [performances]);

  // --------------------------------------------------
  // PAGINATION INDICATOR
  // --------------------------------------------------

  const goToPage = (direction) => {
    if (totalPages <= 1) return;

    const nextIndex = Math.max(
      0,
      Math.min(currentIndex + direction, totalPages - 1)
    );

    if (nextIndex === currentIndex) return;

    flatListRef.current?.scrollToOffset({
      offset: nextIndex * width,
      animated: true,
    });

    setCurrentIndex(nextIndex);
  };

  if (!performances.length) {
    return null;
  }

  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        marginBottom: spacing(26),
      }}
    >
      {/* HEADER */}

      <View
        className="items-start justify-center"
        style={{
          width: "95%",
          marginBottom: spacing(24),
          gap: spacing(4),
        }}
      >
        <View
          className="flex-row items-center justify-center"
          style={{
            gap: spacing(12),
            marginBottom: spacing(4),
          }}
        >
          <Text
            className="uppercase"
            style={{
              fontSize: scale(15),
              fontWeight: "900",
              letterSpacing: scale(0.6),
              color: "#E8B95A",
            }}
          >
            {title}
          </Text>

          <View
            className="flex-1"
            style={{
              height: scale(1),
              backgroundColor: "rgba(232,185,90,0.35)",
            }}
          />
        </View>

        <Text
          className="uppercase"
          style={{
            marginTop: spacing(5),
            fontSize: scale(11),
            fontWeight: "600",
            letterSpacing: scale(0.2),
            color: "rgba(255,255,255,0.80)",
            textAlign: "center",
          }}
        >
          {subTitle}
        </Text>
      </View>

      {/* CAROUSEL */}

      <View
        style={{
          width,
          alignItems: "center",
          justifyContent: "center",
        }}
        className="flex-1 bg-black"
      >
        <FlatList
          ref={flatListRef}
          style={{ width }}
          horizontal
          data={displayData}
          keyExtractor={(item) => item._id.toString()}
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          decelerationRate="fast"
          onMomentumScrollEnd={(event) => {
            const index = Math.round(
              event.nativeEvent.contentOffset.x / width
            );

            setCurrentIndex(
              Math.max(0, Math.min(index, totalPages - 1))
            );
          }}
          renderItem={({ item }) => (
            <View
              style={{
                width,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FeaturedCard
                entry={item}
                width={CARD_WIDTH}
                height={width / 1.5}
                setSelectedPost={openPerformance}
              />
            </View>
          )}
        />
      </View>

      {/* BOTTOM PAGE INDICATOR */}

      {totalPages > 1 && (
        <View
          style={{
            width: "95%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: spacing(16),
            paddingHorizontal: scale(3),
            borderRadius: scale(12),
          }}
        >
          <View className="flex-row items-center flex-1">
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: scale(11),
                fontWeight: "900",
                letterSpacing: scale(1.2),
              }}
            >
              SPOTLIGHTS
            </Text>

            <View
              className="flex-row items-center"
              style={{
                marginLeft: scale(14),
                gap: scale(6),
              }}
            >
              {Array.from({ length: totalPages }).map((_, index) => {
                const isActive = currentIndex === index;

                return (
                  <Pressable
                    key={index}
                    onPress={() => goToPage(index - currentIndex)}
                    hitSlop={7}
                    style={{
                      width: isActive ? scale(10) : scale(6),
                      height: scale(6),
                      borderRadius: scale(10),
                      backgroundColor: isActive
                        ? "#E8B95A"
                        : "rgba(255,255,255,0.48)",
                    }}
                  />
                );
              })}
            </View>
          </View>

          <Pressable
            onPress={() => {
              // Full Spotlight discovery can be connected later.
            }}
            hitSlop={8}
            className="flex-row items-center"
            style={{
              paddingHorizontal: scale(11),
              paddingVertical: scale(8),
              borderRadius: scale(20),
              backgroundColor: "rgba(232,185,90,0.11)",
            }}
          >
            <Text
              style={{
                color: "#E8B95A",
                fontSize: scale(9),
                fontWeight: "900",
                letterSpacing: scale(0.8),
              }}
            >
              VIEW ALL
            </Text>

            <Ionicons
              name="arrow-forward"
              size={scale(13)}
              color="#E8B95A"
              style={{ marginLeft: scale(6) }}
            />
          </Pressable>
        </View>
      )}
    </View>
  );
}
