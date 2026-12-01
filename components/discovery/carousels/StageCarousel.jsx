import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  Animated,
  Dimensions,
  FlatList,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";
import LoadingActivity from "../../modal/loadingActivity";
import { getRegionName } from "../../../helper";
import StageCard from "../cards/StageCard";
import CarouselIndicator from "../indicator/carouselIndicator";
import DiamandSeperator from "../../custom/diamandSeperator";

export default function StageCarousel({
  type = "local",
}) {
  const {
    isLoading,
    globalRefresh,
    userCountryCode,
    trendingStages,
    hotStages,
    spacing,
    colorTheme,
    scale,
  } = useGlobalContext();

  const mainScrollX = useRef(new Animated.Value(0)).current;
  const mainFlatListRef = useRef(null);
  const [currentStage, setCurrentStage] = useState(0);

  const { width, height } = Dimensions.get("window");
  const CARD_WIDTH = width - spacing(16);

  const stages =
    type === "global"
      ? hotStages
      : type === "regional"
      ? trendingStages
      : type === "local"
      ? trendingStages
      : [];

  const displayStages = stages.slice(0, 5);
  const totalPages = displayStages.length;

  const title =
    type === "global"
      ? "Hot Stages"
      : type === "regional"
      ? " Regional Stages "
      : "Trending Stages";

  const subTitle =
    type === "global"
      ? " Discover where talent is making waves right now"
      : type === "regional"
      ? "Stages from your region"
      : `Explore stages near you and across ${getRegionName(
          userCountryCode
        )}`;

  useEffect(() => {
    setCurrentStage(0);

    mainFlatListRef.current?.scrollToOffset({
      offset: 0,
      animated: false,
    });
  }, [type, stages]);

  const goToPage = (direction) => {
    if (totalPages <= 1) return;

    const nextIndex = Math.max(
      0,
      Math.min(currentStage + direction, totalPages - 1)
    );

    if (nextIndex === currentStage) return;

    mainFlatListRef.current?.scrollToOffset({
      offset: nextIndex * width,
      animated: true,
    });

    setCurrentStage(nextIndex);
  };

  const renderMainItem = ({ item }) => {
    return (
      <View
        style={{
          width,
        }}
      >
        <StageCard
          entry={item}
          width={CARD_WIDTH}
          height={width / 1.2}
        />
      </View>
    );
  };

  if (globalRefresh || !stages?.length) return null;

  return (
    <View
      style={{
        width: "100%",
        alignItems: "center",
        marginBottom: spacing(26),
      }}
    >


      <View
        className="items-start center justify- center"
        style={{
          width: "95%",
          marginBottom: spacing(24),
          gap: spacing(4),
        }}
      >
        <View
          className="flex-row items-center justify- center"
          style={{
            gap: spacing(12),
            marginBottom: spacing(4),
          }}
        >
    

          <Text
            className = "uppercase"
            style={{
              fontSize: scale(15),
              fontWeight: "800",
              letterSpacing: scale(0.8),
              color: "#E8B95A",
            }}
          >
            {title}
          </Text>

          <View
            style={{
              // width: scale(18),
              height: scale(1),
              backgroundColor: "rgba(232,185,90,0.35)",
            }}
            className = "flex-1"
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
          ref={mainFlatListRef}
          horizontal
          data={displayStages}
          extraData={globalRefresh}
          renderItem={renderMainItem}
          keyExtractor={(item) => item._id.toString()}
          showsHorizontalScrollIndicator={false}
          pagingEnabled
          decelerationRate="fast"
          removeClippedSubviews
          bounces={false}
          scrollEventThrottle={16}
          initialNumToRender={2}
          maxToRenderPerBatch={5}
          windowSize={5}
          onMomentumScrollEnd={(event) => {
            const index = Math.round(
              event.nativeEvent.contentOffset.x / width
            );

            setCurrentStage(
              Math.max(0, Math.min(index, totalPages - 1))
            );
          }}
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
          // paddingVertical: scale(13),
          // backgroundColor: "#1b1a1a",
          borderRadius: scale(12),
        }}  >
          {/* TITLE + PAGINATION DOTS */}
          <View className="flex-row items-center flex-1">
            <Text
              style={{
                color: "#FFFFFF",
                fontSize: scale(11),
                fontWeight: "900",
                letterSpacing: scale(1.2),
              }}
            >
              STAGES
            </Text>
        
            <View
              className="flex-row items-center"
              style={{
                marginLeft: scale(14),
                gap: scale(6),
              }}
            >
              {Array.from({ length: totalPages }).map((_, index) => {
                const isActive = currentStage === index;
        
                return (
                  <Pressable
                    key={index}
                    onPress={() => goToPage(index - currentStage)}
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
     
          {/* VIEW ALL STAGES */}
          <Pressable
            onPress={() => {
              // Open your full stages list here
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