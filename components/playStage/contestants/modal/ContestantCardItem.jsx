
import React, { useEffect, useRef } from "react";
import {
  View,
  Text,
  Image,
  Pressable,
  Animated,
} from "react-native";
import VoteButton from "../../custom/VoteButton";
import ContestantVoteButton from "../../custom/contestantVoteButton";
import { countries } from "../../../../utilities/TypeData";

export default function ContestantCardItem({
  contestant,
  voterEntry ,
  index = 0,
  isSelected = false,
  onPress,
  onPressVote ,
  scale,
  spacing,
}) {
  const opacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(16)).current;

  useEffect(() => {
    opacity.setValue(0);
    translateY.setValue(16);

    const animation = Animated.parallel([
      Animated.timing(opacity, {
        toValue: 1,
        duration: 450,
        delay: index * 75,
        useNativeDriver: true,
      }),
      Animated.spring(translateY, {
        toValue: 0,
        friction: 8,
        tension: 55,
        delay: index * 75,
        useNativeDriver: true,
      }),
    ]);

    animation.start();

    return () => animation.stop();
  }, [index, opacity, translateY]);

  const name =
    contestant?.user?.name ||
    contestant?.name ||
    "Contestant";

  const profileImage =
    contestant?.user?.profileImage?.publicUrl;

  const rank = contestant?.rank;
  const voteCount = contestant?.voteCount || 0;

  const isVoted = voterEntry?.post_id?.toString() === contestant?._id?.toString();

  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  const isFirst = Number(rank) === 1;

  return (
    <Animated.View
      style={{
        flex: 1,
        opacity,
        transform: [{ translateY }],
        marginBottom: spacing(8),
      }}
    >
      <Pressable
        onPress={onPress}
        style={{
          width: "100%",
        //   height: scale(142),
          paddingVertical: spacing(15),
          paddingHorizontal: spacing(15),
          borderRadius: scale(14),
        //   backgroundColor: isSelected
        //     ? "#20232A"
        //     : "#171D26",
          borderWidth: 1,
          borderColor: isSelected
            ? "rgba(221, 179, 78, 0.75)"
            : "rgba(255,255,255,0.18)",
        //   alignItems: "center",
        //   justifyContent: "center",
        }}
        className = ""
      >

        {/* Selected indicator */}
        {isSelected && (
          <View
            style={{
              position: "absolute",
              top: scale(7),
              left: scale(7),
            }}
          >
            <Text
              style={{
                color: "#DDB34E",
                fontSize: scale(12),
                fontWeight: "800",
              }}
            >
              ✓
            </Text>
          </View>
        )}

        {/* Profile image */}

        <View
        className = "flex-row " >
                <View
                    style={{
                        width: scale(50),
                        height: scale(50),
                        borderRadius: 999,// scale(18),
                        overflow: "hidden",
                        backgroundColor: "#303640",
                        borderWidth: 1,
                        borderColor: "rgba(255,255,255,0.12)",
                        alignItems: "center",
                        justifyContent: "center",
                        marginTop: spacing(2),
                    }}
                    >
                    {profileImage ? (
                        <Image
                        source={{ uri: profileImage }}
                        style={{
                            width: "100%",
                            height: "100%",
                        }}
                        resizeMode="cover"
                        />
                    ) : (
                        <Text
                        style={{
                            color: "#D5D8DE",
                            fontSize: scale(17),
                            fontWeight: "700",
                        }}
                        >
                        {initials}
                        </Text>
                    )}
                </View>

                <View
                style ={{
                    marginLeft:spacing(12)
                }}
                className =" items-start flex-1">
                     {/* Name */}
                    <Text
                    numberOfLines={1}
                    style={{
                        color: "#F7F7F5",
                        fontSize: scale(12),
                        fontWeight: "700",
                        marginTop: spacing(2),
                        width: "100%",
                    }}
                    >
                    {name}
                    </Text>
                      {/* RANK + VOTES */}

                    <View 
                    style = {{
                        marginTop: scale(10)
                    }}
                    className="flex-row mt- 2 ">
                            <Text
                            style={{
                                color: "white",
                                fontSize: scale(9),
                                fontWeight: "600",
                                // letterSpacing: 0.4,
                            }}
                            >
                            {/* {contestant.user.country}{" "} */}
                            {countries.find(c => c.code === contestant.user.country)?.name} {' '}
                            </Text>

                            <Text
                            style={{
                                color: "pink",
                                fontSize:  scale(10),
                                fontWeight: "600",
                                letterSpacing: 0.8,
                            }}
                            >
                            {countries.find(c => c.code === contestant.user.country)?.flag}
                            </Text>
                    </View>

                    {/* PERFORMANCE COUNT */}
               

                </View>
        </View>

        {/* Vote button */}
        <View
          className=" flex-row items-center w-[100%] bor der bo rder-white justify-start"
          style={{
            marginTop: scale(10),
          }}
        >
            <View
            className = "flex-1 flex-col items-start">
                    <View 
                    style = {{
                        // marginTop: scale(10)
                    }}
                    className="flex-row mt- 2 ">
                            <Text
                            style={{
                                color: "gold",
                                fontSize: scale(8),
                                fontWeight: "600",
                                letterSpacing: 0.4,
                            }}
                            >
                            {rank > 3 ? "RANK" : "TOP"}{" "}
                            {rank}
                            </Text>

                            <View className="h-1 w-1 bg-white self-center mx-2" />

                            <Text
                            style={{
                                color: "pink",
                                fontSize:  scale(8),
                                fontWeight: "600",
                                letterSpacing: 0.8,
                            }}
                            >
                            VOTES {voteCount.toLocaleString()}
                            </Text>
                    </View>

                    {/* PERFORMANCE COUNT */}
                    <View
                        className="flex-row items-center"
                        style={{
                        marginTop: scale(6),
                        }}  >
                        <Text
                        style={{
                            color: "white",
                            fontSize: scale(8),
                            fontWeight: "600",
                            // letterSpacing: 0.3,
                        }}
                        >
                        {contestant.performances.length === 1
                            ? "PERFORMANCE"
                            : "PERFORMANCES"} {' '} {contestant.performances.length}
                        </Text>
                    </View>
            </View>
           <View
           className = "h-full">
                <ContestantVoteButton
                    scale={scale}
                    compass = {true}
                    width={scale(40)}
                    height={scale(40)}
                    isVoted={isVoted}
                    spacing={spacing}
                    onPress={onPressVote}
                    // voterEntry={voterEntry}
                    selectedContestant={contestant}
                />
          </View>
        </View>

      </Pressable>
    </Animated.View>
  );
}
