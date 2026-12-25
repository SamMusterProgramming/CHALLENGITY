
import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  Image,
  Animated,
  Pressable,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { getInition } from "../../../helper";
import VoteButton from "../custom/VoteButton";
import ContestantSelectorButton from "./custom/ContestantSelectorButton";
import CountryFlag from "../../common/CountryFlag";

const COLORS = {
  white: "#F7F7F5",
  muted: "#929BA7",
  orange: "#C47B45",
  card: "#171D26",
  border: "rgba(255,255,255,0.09)",
};

function Avatar({ item, size, scale }) {
  const uri = item?.user?.profileImage?.publicUrl;
  return (
    <View
    style={{
        width: size,
        height: size
    }}
    className="items-center justify-between ">
        <View
        className="items-center p- justify-center "
        style={{
            width: scale(58),
            height: scale(58),
            borderRadius: 999,
            // backgroundColor: "#252D38",
            borderWidth: 2,
            borderColor: "gold",
        }}
        >
        {uri ? (
            <Image
            source={{ uri }}
            resizeMode="cover"
            style={{
                width: "100%",
                height: "100%",
            }}
            className = "rounded-full"
            />
        ) : (
            <Text
            style={{
                color: COLORS.white,
                fontSize: scale(11),
                fontWeight: "800",
            }}
            >
            {getInition(item?.user?.name || item?.name || "?")}
            </Text>
        )}
       
        </View>
        <View
        className = "w-[80%]  h-[2px] bg-[gold]/40 " />
    </View>
  );
}

export default function ContestantCard({
  contestant,
  position = "T",
  voterEntry,
  voteCount = 0,
  onVote,
  onOpenSelector,
  scale,
  spacing,
}) {
  const performances = contestant?.performances || [];

  const [performanceIndex, setPerformanceIndex] = useState(0);

  const performanceOpacity = useRef(
    new Animated.Value(1)
  ).current;

  const performanceCount = performances.length;

  const currentPerformance =
    performances[performanceIndex] || null;

  const thumbnailUri =
    currentPerformance?.thumbnail?.publicUrl;

  // ------------------------------------
  // PERFORMANCE THUMBNAIL ANIMATION
  // ------------------------------------

  useEffect(() => {
    let active = true;

    performanceOpacity.stopAnimation();
    performanceOpacity.setValue(1);
    setPerformanceIndex(0);

    if (performances.length <= 1) {
      return () => {
        active = false;
        performanceOpacity.stopAnimation();
      };
    }

    const animateNext = () => {
      if (!active) return;

      Animated.sequence([
        Animated.delay(9200),
        Animated.timing(performanceOpacity, {
          toValue: 0,
          duration: 150,
          useNativeDriver: true,
        }),
      ]).start(({ finished }) => {
        if (!finished || !active) return;

        setPerformanceIndex(previous =>
          (previous + 1) % performances.length
        );

        Animated.timing(performanceOpacity, {
          toValue: 1,
          duration: 450,
          useNativeDriver: true,
        }).start(({ finished: fadeFinished }) => {
          if (fadeFinished && active) {
            animateNext();
          }
        });
      });
    };

    animateNext();

    return () => {
      active = false;
      performanceOpacity.stopAnimation();
    };
  }, [performances, performanceOpacity]);

  const name =
    contestant?.user?.name ||
    contestant?.name ||
    "Contestant";

  const rank = contestant?.rank || "-";

const region = contestant.user.country ; 

  const isVoted =
    voterEntry?.post_id?.toString() ===
    contestant?._id?.toString();

  const cardHeight = scale(70);

  return (
    <View
      className="flex-1 flex-row gap-4 overflow-hidden"
      style={{
        height: cardHeight,
        borderRadius: scale(16),
        }}
    >



      {/* -------------------------------- */}
      {/* LEFT: CONTESTANT INFORMATION */}
      {/* -------------------------------- */}

      <View
        className="flex-1 w- [70%] justify-between"
        style={{
          paddingHorizontal: scale(10),
        }} >

        <Pressable
        //   onPress={onOpenSelector}
          className="flex-1 justify- between" >


          {/* PROFILE + NAME */}

          <View className="flex-row flex-1 items-end">
            
            
            <Avatar
              item={contestant}
              size={cardHeight}
              scale={scale}
            />

            <View
              className="flex-1 pb- 1 items-start justify-center"
              style={{
                marginLeft: scale(11),
                height : cardHeight
              }}
            >
              <View
               style = {{
                marginBottom: scale(12)
              }}
              className = "flex-row justify-start w-full items-center">
                <Text
                    numberOfLines={1}
                    style={{
                    color: COLORS.white,
                    fontSize: scale(16),
                    fontWeight: "800",
                    letterSpacing: 0.15,
                    }}
                    className = "flex-1"
                >
                    {name}  {' '}
                </Text>
                {/* <Text
                    numberOfLines={1}
                    style={{
                    color: COLORS.white,
                    fontSize: scale(13),
                    fontWeight: "600",
                    letterSpacing: 0.15,
                    }}
                >
                    {region} {' '}
                </Text>
                <CountryFlag code={region} size={15} /> */}
              </View>

              {/* RANK + VOTES */}

              <View 
              style = {{
                marginBottom: scale(16)
              }}
              className="flex-row mt- auto ">
                    <Text
                    style={{
                        color: "gold",
                        fontSize: scale(9),
                        fontWeight: "600",
                        letterSpacing: 0.4,
                    }}
                    >
                    {rank > 3 ? "RANK" : "TOP"}{" "}
                    {rank}
                    </Text>

                    <View className="h-1 w-1 bg-white rounded-full self-center mx-2" />

                    <Text
                    style={{
                        color: "pink",
                        fontSize:  scale(9),
                        fontWeight: "600",
                        letterSpacing: 0.4,
                    }}
                    >
                    VOTES {voteCount.toLocaleString()}
                    </Text>
                    <Text
                    style={{
                        color: COLORS.white,
                        fontSize: scale(9),
                        fontWeight: "600",
                        // letterSpacing: 0.3,
                    }}
                    >
                    {' '} |  {performanceCount === 1
                        ? "POST"
                        : "POSTS"} {' '} {performanceCount}
                    </Text>
                </View>

            </View>

            
          </View>
        
       
        </Pressable>

      
      </View>

  
    </View>
  );
}
