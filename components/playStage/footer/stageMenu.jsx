
import React, { useMemo, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  FlatList,
} from "react-native";

import { MotiView } from "moti";

import {
  AntDesign,
  MaterialCommunityIcons,
} from "@expo/vector-icons";

import { router } from "expo-router";

import { countries } from "../../../utilities/TypeData";

import { useGlobalContext } from "../../../context/GlobalProvider";
import { formatCount } from "../../../helper";
import TalentIconSelector from "../../common/talentIconSelector";
import CountryFlag from "../../common/CountryFlag";
import { LinearGradient } from "expo-linear-gradient";
import MarqueeText from "../custom/marqueeText";

export default function StageMenu({
  height,
  width,
  actionType,
  isFavourite,
  stage,
  globalRefresh,
  refresh,
  setRefresh,
  setOpenParticipationModal,
  menuOpen, setMenuOpen , selection
}) {
  const { openShare, scale, spacing, user } = useGlobalContext();

 

  const region = countries.find(
    c => c.code === stage.region
  );

  // ------------------------------------
  // CONTESTANT STATUS
  // ------------------------------------

  const getId = value => {
    if (!value) return "";
    return String(value?._id || value);
  };

  const userId = user?._id;

  const activeContestant = useMemo(
    () =>
      stage?.contestants?.find(
        contestant => getId(contestant.user_id) === userId
      ),
    [stage?.contestants, userId]
  );

  const queuedContestant = useMemo(
    () =>
      stage?.queue?.find(
        contestant => getId(contestant.user_id) === userId
      ),
    [stage?.queue, userId]
  );

  const eliminatedContestant = useMemo(
    () =>
      stage?.eliminations?.find(
        contestant => getId(contestant.user_id) === userId
      ),
    [stage?.eliminations, userId]
  );

  const myContestant =
    activeContestant ||
    queuedContestant ||
    eliminatedContestant;

  const status = activeContestant
    ? "ON STAGE"
    : queuedContestant
      ? "IN QUEUE"
      : eliminatedContestant
        ? "ELIMINATED"
        : "NON-PARTICIPANT";

  const statusConfig = {
    active: {
      label: "ACTIVE CONTESTANT",
      color: "#35D39A",
    },
    queued: {
      label: "WAITING IN QUEUE",
      color: "#F4B942",
    },
    eliminated: {
      label: "ELIMINATED",
      color: "#F16C75",
    },
    "not-participating": {
      label: "NOT PARTICIPATING",
      color: "#A0A5B2",
    },
  };

  const currentStatus = status;

  // ------------------------------------
  // STAGE COUNTS
  // ------------------------------------

  const contestantCount = stage.contestants?.length || 0;
  const queueCount = stage.queue?.length || 0;
  const eliminationCount = stage.eliminations?.length || 0;

  const performanceCount =
    stage.contestants?.reduce(
      (total, contestant) =>
        total + (contestant.performances?.length || 0),
      0
    ) || 0;

  // ------------------------------------
  // MENU ACTIONS
  // ------------------------------------


 const marqueeText = selection == "participation" ? `YOU ARE * ${currentStatus} *   ${activeContestant ? ` .   RANKED ${activeContestant.rank} - VOTES ${activeContestant.voteCount}`
    : ""
}` : `${stage.talentType} Stage . ${stage.contestants.length} Contestants On stage`

  // ------------------------------------
  // DISPLAY
  // ------------------------------------

  return (
    <MotiView
      from={{
        opacity: 0,
        translateY: height * 0.3,
      }}
      animate={{
        opacity: 1,
        translateY: 0,
      }}
      transition={{
        type: "timing",
        duration: 450,
      }}
      style={{
        height,
        width,
        position: "absolute",
        bottom: 0,
        zIndex: 30,
      }}
    >
      {/* FULL COVER BACKGROUND */}

      <View
        className="flex-1 w-full overflow-hidden "
        style={{
          height: "100%",
          paddingBottom: spacing(20),
        }}
      >
        {/* <LinearGradient
          colors={["#f00000", "#E2BD68", "#f00000"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            height: 1.5,
            width: "100%",
          }}
        /> */}

        {/* DARK CINEMATIC OVERLAY */}

        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(4,6,10,0.26)",
            "rgba(4,6,10,0.34)",
            "rgba(4,6,10,0.29)",
            "rgba(4,6,10,0.46)",
          ]}
          locations={[0, 0.3, 0.65, 1]}
          style={{
            position: "absolute",
            width: "50%",
            height: "100%",
          }}
        />

        {/* MAIN CONTENT */}

        <View className="flex-1 justify-between">

          {/* STAGE NAME + MARQUEE */}

          <View
            className="w-full item-center mt-auto"
            style={{
              marginBottom: spacing(24),
              paddingHorizontal: spacing(20),
            }}
          >
            <View className="flex-row justify-between items-end w-full">
              <Text
                numberOfLines={1}
                className="text-white"
                style={{
                  fontSize:
                    stage?.name?.length > 16
                      ? scale(15)
                      : scale(17),
                  fontWeight: "900",
                  letterSpacing: 0.7,
                  textShadowColor: "rgba(0,0,0,0.95)",
                  textShadowRadius: 8,
                  textShadowOffset: {
                    width: 0,
                    height: 2,
                  },
                }}
              >
                {stage.name}
              </Text>
            </View>

                <View
                  style={{
                    marginTop: spacing(20),
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "space-between",
                    zIndex: 20,
                    // flex:1
                  }}
                >
              

                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => {
                      // setOpenParticipationModal(true);
                    }}
                    className="flex-row flex- 1 items-center gap- 4 justify-between"
                    style={{
                      // width: Math.min(width * 0.7, scale(285)),
                      flexShrink: 1,
                      borderRadius: scale(18),
                      // paddingHorizontal: spacing(18),
                    }}
                  >
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        paddingVertical: spacing(10),
                        // gap: spacing(5),
                      }}
                      className="border-l-2  rounded-l-full pl-4 border-t-2 border-b-2 border-[gold]/30"
                    >

                      <Text
                        style={{
                          color: "#E5E5E5",
                          fontSize: scale(9),
                          fontWeight: "800",
                          letterSpacing: 1.2,
                        }}
                      >
                      {selection == "participation" ? "MY PARTICIPATION" : "STAGE CONTEST"}  
                      </Text>
                    </View>

                    <View
                      style={{
                        width: "55%",
                        overflow: "hidden",
                        alignItems: "center",
                      }}
                      className = "flex- 1 ml-auto"
                    >
                      <MarqueeText
                        text={marqueeText} 
                        // {`YOU ARE * ${currentStatus} *   ${
                        //   activeContestant
                        //     ? ` .   RANKED ${activeContestant.rank} - VOTES ${activeContestant.voteCount}`
                        //     : ""
                        // }`}
                        speed={30}
                        gap={15}
                        containerClassName="w-full justify-end"
                        textClassName="text-gray-300 uppercase text-xs font-semibold"
                        containerStyle={{}}
                      />
                    </View>
                  </TouchableOpacity>
                </View>
          </View>

          {/* REGION + TALENT + COUNTS */}

          <View
            className="flex-row items-center justify-between"
            style={{
              marginBottom: spacing(12),
              paddingHorizontal: spacing(16),
            }}
          >
            {/* TALENT */}

            <View className="flex-row items-center">
              <View
                className="items-center p-1 justify-center"
                style={{
                  borderRadius: scale(5),
                  backgroundColor: "rgba(0,0,0,0.78)",
                  marginRight: spacing(7),
                }}
              >
                <TalentIconSelector
                  code={stage.talentType}
                  size={scale(25)}
                />
              </View>

              <View style={{ flexShrink: 1 }}>
                <Text
                  numberOfLines={1}
                  className="text-white"
                  style={{
                    fontSize: scale(11),
                    fontWeight: "800",
                  }}
                >
                  {stage.talentType?.toUpperCase() || "TALENT"}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.68)",
                    fontSize: scale(8),
                    marginTop: scale(3),
                  }}
                >
                  Talent category
                </Text>
              </View>
            </View>

            {/* REGION */}

            <View
              style={{
                marginLeft: spacing(16),
              }}
              className="flex-row items-center"
            >
              <View
                className="items-center p-1 justify-center"
                style={{
                  borderRadius: scale(5),
                  backgroundColor: "rgba(0,0,0,0.78)",
                  marginRight: spacing(8),
                }}
              >
                <CountryFlag
                  code={stage.region}
                  size={scale(22)}
                />
              </View>

              <View style={{ marginTop: scale(3) }}>
                <Text
                  numberOfLines={1}
                  className="text-white uppercase"
                  style={{
                    fontSize: scale(11),
                    fontWeight: "800",
                    maxWidth: scale(89),
                  }}
                >
                  {region?.name || stage.region || "Worldwide"}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.68)",
                    fontSize: scale(8),
                    marginTop: scale(3),
                  }}
                >
                  Region
                </Text>
              </View>
            </View>

            {/* COUNTS */}

            <View className="flex-row items-center gap-2 justify-end flex-1">
              <View
                className="items-center gap-1"
                style={{
                  marginHorizontal: spacing(8),
                }}
              >
                <Text
                  style={{
                    color: "#FFF",
                    fontSize: scale(13),
                    fontWeight: "900",
                  }}
                >
                  {formatCount(contestantCount)}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.76)",
                    fontSize: scale(7),
                    fontWeight: "600",
                  }}
                >
                  ON STAGE
                </Text>
              </View>

              <View
                style={{
                  width: 1,
                  height: scale(23),
                  backgroundColor: "rgba(255,255,255,0.28)",
                }}
              />

              <View
                className="items-center gap-1"
                style={{
                  marginLeft: spacing(8),
                }}
              >
                <Text
                  className="text-white"
                  style={{
                    fontSize: scale(13),
                    fontWeight: "900",
                  }}
                >
                  {formatCount(performanceCount)}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.76)",
                    fontSize: scale(7),
                    fontWeight: "600",
                  }}
                >
                  POSTS
                </Text>
              </View>
            </View>
          </View>
        </View>

                <TouchableOpacity
                    activeOpacity={0.75}
                    onPress={() => setMenuOpen(prev => !prev)}
                    hitSlop={scale(8)}
                    accessibilityRole="button"
                    accessibilityLabel={
                      menuOpen ? "Close stage menu" : "Open stage menu"
                    }
                    style={{
                      width: scale(48),
                      height: scale(40),
                      // borderRadius: scale(11),
                      alignItems: "center",
                      justifyContent: "center",
                      backgroundColor: menuOpen
                        ?  "rgba(255,255,255,0.24)"
                        : "rgba(8,11,16,0.72)",
                    }}
                    className = "rounded-b-xl absolute top-1 right-0"
                  >
                    <MotiView
                      animate={{
                        rotate: menuOpen ? "90deg" : "0deg",
                      }}
                      transition={{
                        type: "timing",
                        duration: 220,
                      }}
                    >
                      <MaterialCommunityIcons
                        name={menuOpen ? "close" : "menu"}
                        size={scale(25)}
                        color={menuOpen ? "#E0E1E4" : "#E0E1E4"}
                      />
                    </MotiView>
                  </TouchableOpacity>

      </View>
    </MotiView>
  );
}
