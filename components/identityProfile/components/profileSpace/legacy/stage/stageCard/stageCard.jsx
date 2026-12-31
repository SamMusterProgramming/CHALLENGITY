import React, { useCallback, useMemo, useState } from "react";
import {
  View,
  Text,
  Pressable,
  Image,
  LayoutAnimation,
  Platform,
  UIManager,
  TouchableOpacity,
} from "react-native";
import { router } from "expo-router";
import {
    useGlobalContext,
  } from "../../../../../../../context/GlobalProvider";

import CountryFlag
  from "../../../../../../common/CountryFlag";

import { LinearGradient } from "expo-linear-gradient";
import { arenaProfileAvatar, formatCount, talentAvatar } from "../../../../../../../helper";
import MarqueeText from "../../../../../../playStage/custom/marqueeText";
import TalentIconSelector from "../../../../../../common/talentIconSelector";
if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

const ANIMATION_CONFIG = {
  duration: 280,
  update: {
    type: LayoutAnimation.Types.easeInEaseOut,
  },
  create: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
  delete: {
    type: LayoutAnimation.Types.easeInEaseOut,
    property: LayoutAnimation.Properties.opacity,
  },
};

const normalizeId = (value) => {
  if (value === null || value === undefined) return "";
  return value?.toString?.() ?? String(value);
};

const getEntryUserId = (entry) => {
  if (entry === null || entry === undefined) return "";

  if (typeof entry === "string" || typeof entry === "number") {
    return normalizeId(entry);
  }

  return normalizeId(
    entry?.user_id ??
      entry?.userId ??
      entry?.user?.id ??
      entry?.user?._id ??
      entry?._id
  );
};

const getEntryPerformances = (entry) => {
  if (!entry || typeof entry !== "object") return [];

  if (Array.isArray(entry.performances)) {
    return entry.performances;
  }

  if (Array.isArray(entry.performance)) {
    return entry.performance;
  }

  return [];
};

const getThumbnail = (performance) => {
  return (
    performance?.thumbnail?.cdnUrl ||
    performance?.thumbnail?.publicUrl ||
    performance?.thumbnail?.url ||
    null
  );
};

const StageCard = ({ stage, profile , onOpenStage  , width}) => {
  const { user, spacing, scale ,getArenaPerformanceThumbnailHeight } = useGlobalContext();
  const [expanded, setExpanded] = useState(true);
  const currentUserId = normalizeId(profile?._id);
  const contestants = Array.isArray(stage?.contestants)
    ? stage.contestants
    : [];
  const queue = Array.isArray(stage?.queue) ? stage.queue : [];

  const eliminations = Array.isArray(stage?.eliminations)
    ? stage.eliminations
    : [];

  /*
   * ---------------------------------------------------------
   * USER PARTICIPATION
   * ---------------------------------------------------------
   */

  const participation = useMemo(() => {
    const contestant = contestants.find(
      (entry) => getEntryUserId(entry) === currentUserId
    );

    if (contestant) {
      return {
        type: "contestant",
        status: "ON STAGE",
        entry: contestant,
        performances: getEntryPerformances(contestant),
        rank: contestant?.rank ?? null,
      };
    }

    const queued = queue.find(
      (entry) => getEntryUserId(entry) === currentUserId
    );

    if (queued) {
      return {
        type: "queue",
        status: "IN QUEUE",
        entry: queued,
        performances: getEntryPerformances(queued),
        rank: null,
      };
    }

    const eliminated = eliminations.find(
      (entry) => getEntryUserId(entry) === currentUserId
    );

    if (eliminated) {
      return {
        type: "eliminated",
        status: "ELIMINATED",
        entry: eliminated,
        performances: getEntryPerformances(eliminated),
        rank: eliminated?.rank ?? null,
      };
    }

    return {
      type: null,
      status: null,
      entry: null,
      performances: [],
      rank: null,
    };
  }, [
    contestants,
    queue,
    eliminations,
    currentUserId,
  ]);

  /*
   * ---------------------------------------------------------
   * CURRENT ROUND
   * ---------------------------------------------------------
   */

  const currentEdition = useMemo(() => {
    const editions = Array.isArray(stage?.editions)
      ? stage.editions
      : [];

    return (
      editions.find((edition) => edition?.status === "open") ||
      editions[editions.length - 1] ||
      null
    );
  }, [stage?.editions]);

  const round = currentEdition?.round ?? 1;

  /*
   * ---------------------------------------------------------
   * PERFORMANCE THUMBNAILS
   * ---------------------------------------------------------
   */

//   const participantThumbnail1 = participation.status == "ON STAGE" ? participation.performances[0]?.thumbnail.publicUrl
//   : contestants.length > 0 ? contestants[0]?.performances[0]?.thumbnail.publicUrl//user?.profileImage?.publicUrl || user.profileImage.publicUrl
//   : arenaProfileAvatar[stage.talentType.toLowerCase()]?.publicUrl

// const participantThumbnail2 = participation.status == "ON STAGE" && participation.rank == 1 ? contestants[1]?.performances[0].thumbnail.publicUrl     
//   : participation.status == "ON STAGE" && participation.rank == 2 ? contestants[0]?.performances[0]?.thumbnail.publicUrl
//   : contestants[0]?.performances[0]?.thumbnail.publicUrl

// const participantProfile1 =  participation.status == "ON STAGE" ? profile.profileImage.publicUrl 
// : contestants.length > 0 ? contestants[0]?.user?.profileImage?.publicUrl 
// : null

// const participantProfile2 = participation.status == "ON STAGE" && participation.rank == 2 ? contestants[0]?.user?.profileImage?.publicUrl
// : contestants[0]?.user?.profileImage?.publicUrl || null

const contestantToDisplay1 = participation.status == "ON STAGE" ? participation.entry : 
                             contestants.length > 0 ? contestants[0] : null
const filteredContestants = contestants.length > 1 ? contestants.filter(c => c.user._id !== profile._id) : []

const contestantToDisplay2 = filteredContestants.length > 0 ? participation.status == "ON STAGE" ? filteredContestants[0] : filteredContestants[1]
                             :  null



const performances = participation.performances || [];

const thumbnails = useMemo(() => {
  return performances
    .map(getThumbnail)
    .filter(Boolean)
    .slice(0, 2);
}, [performances]);

const remainingPerformances = Math.max(
  performances.length - thumbnails.length,
  0
);

  

const toggleExpanded = useCallback(() => {
  LayoutAnimation.configureNext(ANIMATION_CONFIG);
  setExpanded((previous) => !previous);
}, []);

const handleOpenStage = useCallback(() => {
  if (onOpenStage) {
    onOpenStage(stage);
    return;
  }

  router.push({
    pathname: "/stageProfile",
    params: {
      stage_id: normalizeId(stage?._id),
      selectedContestantId : profile._id
    },
  });
}, [stage, onOpenStage]);

const country = stage?.region || "DZ";

  return (
    <TouchableOpacity
      activeOpacity={0.94}
      onPress={() => 
        router.push({
          pathname: "/playStage",
          params: { 
                    stage_id: stage._id ,
                    selectedContestantId : profile._id
          },
        })
      }
      style={{
        width ,
        borderRadius : scale(18),
        borderWidth: 1,
        borderColor: "rgba(232,185,90,0.28)",
      }}
      className="self-center  rounded -[5px] bg -[#202125]  sha dow-black/25" >

      <View
      style ={{
        height :getArenaPerformanceThumbnailHeight() - scale(30),
        gap: spacing(6),
        paddingBottom: spacing(6),
        borderRadius : scale(18),
      }}
       className=" p- 1 roun ded-t-xl bg-black bor der-l-2 bo rder-r-2 bord er-t-2 bo rder-primary [#252424] justify-center flex -1 flex-row  ">

          <View
                  className="flex-row flex-1"
                  style={{
                    gap: spacing(6),
                    // paddingVertical: spacing(6),
                  }}  >
                    <Image
                        source={{ uri:  talentAvatar[stage.talentType?.toLowerCase()]?.publicUrl}}
                        resizeMode="cover"
                        style={{
                          height : "100%",
                          borderRadius : scale(18),
                        }}
                        className="h- full w-full  "
                        />  

                    {participation.status && (
                         <View
                         style={{
                           
                           width: width * 0.3,
                           height: scale(25),
                           overflow: "hidden",
                           borderRadius: scale(6),
                           backgroundColor: "black",
                           borderWidth: 0.6,
                           borderColor: "rgba(214,173,92,0.25)",
                           justifyContent: "center",
                         }}
                         className = "absolute  top-4 left-4"
                       >
                           {/* LEFT FADE */}
                           <LinearGradient
                             colors={[
                               "rgba(10,10,10,0.95)",
                               "rgba(10,10,10,0)",
                             ]}
                             start={{ x: 0, y: 0 }}
                             end={{ x: 1, y: 0 }}
                             pointerEvents="none"
                             style={{
                               position: "absolute",
                               left: 0,
                               top: 0,
                               bottom: 0,
                               width: scale(13),
                               zIndex: 2,
                             }}
                           />
           
                           {/* RIGHT FADE */}
                           <LinearGradient
                             colors={[
                               "rgba(10,10,10,0)",
                               "rgba(10,10,10,0.95)",
                             ]}
                             start={{ x: 0, y: 0 }}
                             end={{ x: 1, y: 0 }}
                             pointerEvents="none"
                             style={{
                               position: "absolute",
                               right: 0,
                               top: 0,
                               bottom: 0,
                               width: scale(13),
                               zIndex: 2,
                             }}
                           />
           
                           <MarqueeText
                             text= {`${profile.name.split(" ")[0].toUpperCase()} IS ${participation.status}`}
                             speed={30}
                             gap={25}
                             containerClassName="w-full justify-center"
                             textClassName= {`text-$ textClassName= ${`text-${participation.status == "ON STAGE"? "gray-100"
                                                   :participation.status == "IN QUEUE"?"gray-100" :"ray-100"} text-xs font-bold`} text-xs font-bold`}
                             containerStyle={{
                               height: scale(25),
                               justifyContent: "center",
                             }}
                           />
                       </View>
           
                    )}
          </View>


          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(0,0,0,0.14)",
              "rgba(0,0,0,0.34)",
              "#000",
            ]}
            locations={[0, 0.63, 1]}
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              top: 0,
              bottom: 0,
            }}
          />

       

      </View>


       {/* footer */}

      <View
          className="flex-col  rou nded-b-xl bor der-x-2 bord er-b-2 bor der-primary [#252424]  items-start justify-start w-full"
          style={{
              height : scale(175),
              paddingHorizontal : spacing(16)
          }}  >

            <View
                  style={{
                    flexDirection: "row",
                    marginTop: -spacing(66),
                    gap : spacing(4)
                  }}
                >
                  <View
                    style={{
                      width: scale(80),
                      height: scale(120),
                      borderRadius: 8,
                      padding: 1,
                      backgroundColor: "#181713",
                      borderWidth: 1,
                      borderColor: "#B8943D",
                      overflow: "hidden",
                    }} 
                    className = "opacity-65"
                    >

                      { contestantToDisplay1 ? (
                        <Image
                          source={{ uri:contestantToDisplay1.performances[0]?.thumbnail.publicUrl }}
                          resizeMode="cover"
                          style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: 8,
                          }}
                        />
                      ) : (
                        <Image
                          source={{ uri:arenaProfileAvatar[stage.talentType?.toLowerCase()]?.publicUrl }}
                          resizeMode="cover"
                          style={{
                            width: "100%",
                            height: "100%",
                            borderRadius: 8,
                          }}
                        />
                      ) }
                  
                    
                  </View>

                  { contestantToDisplay2 && (
                  <View
                    style={{
                      width: scale(80),
                      height: scale(120),
                      borderRadius: 8,
                      padding: 1,
                      backgroundColor: "#181713",
                      borderWidth: 1,
                      borderColor: "#B8943D",
                      overflow: "hidden",
                    }}
                    className = "opacity-65"
                  >
                      <Image
                        source={{ uri: contestantToDisplay2.performances[0].thumbnail.publicUrl }}
                        resizeMode="cover"
                        style={{
                          width: "100%",
                          height: "100%",
                          borderRadius: 8,
                        }}
                      />
                  
                  </View>
                  ) }
          
                  {/* arena identity  */}
                  <View
                    style={{
                      overflow: "hidden",
                      marginLeft : spacing(16)
                    }}
                    className = "items-center flex-1 justify-between"
                        >

                      <Text
                        numberOfLines={1}
                        style={{
                          color: "#F5F3ED",
                          fontSize: scale(14),
                          // lineHeight: scale(33),
                          fontWeight: "900",
                          letterSpacing: -0.6,
                        }}
                      >
                        {stage?.name || "Stage"}
                      </Text>

                      <View
                        style={{
                          paddingTop: 7,
                          // height: scale(80),
                        }}
                        className = "flex-row justify-center  flex-1 items-end"
                        >
                          <View
                          className = "flex-col gap-3 items-center ">
                              <TalentIconSelector code={stage.talentType} size={scale(43)} />
                              <Text
                                style={{
                                  color: "#fff",
                                  fontSize: scale(9),
                                  fontWeight: "600",
                                }}
                              >
                                {stage.talentType?.toUpperCase() || "Talent type"}
                              </Text>
                          </View>
                          <View
                          className="justify-center  h-full items-center">
                            <View
                            className ="mx-4  h-2 w-2 bg-[#c0c0c0] rounded-full "
                              />
                          </View>
                          <View
                          className = "flex-col gap-4 ml-3 items-center">
                              
                              <CountryFlag code={stage.region} size={scale(35)} />
                              <Text
                                style={{
                                  color: "#fff",
                                  fontSize: scale(9),
                                  fontWeight: "600",
                                  letterSpacing : 2.8
                                }}
                              >
                                {stage.region || "US"}
                              </Text>
                          </View>
                      </View>


                  </View>

                </View>

                <View
                style = {{
                  marginTop : spacing(16),
                  gap : spacing(6)
                 }}
                className = "flex-row gap -4" >
                       {contestantToDisplay1 ? ( 
                        <View
                          style = {{
                            width : scale(78),
                            paddingVertical : scale(8)
                          }}
                          className = " flex-row border  border-[gold]/25 rounded-3xl justify-center items-end gap-3" >
                              <Image
                                  source={{ uri: contestantToDisplay1.user.profileImage.publicUrl }}
                                  resizeMode="cover"
                                  style={{
                                    width: scale(25),
                                    height: scale(25),
                                  }}
                                  className = " z-50 rounded-full"
                                />
                                <Text
                                  numberOfLines={1}
                                  style={{
                                    color: "gold",
                                    fontSize: scale(11),
                                    // lineHeight: scale(33),
                                    fontWeight: "600",
                                    letterSpacing: -0.6,
                                  }}
                                >
                                #{''} {contestantToDisplay1.rank}
                                </Text>
                          </View>
                          ):(
                            <View
                            style = {{
                              // width : scale(78),
                              paddingVertical : scale(12)
                            }}
                            className = " flex-row flex-1 border  border-[gold]/25 rounded-3xl justify-center items-end gap-2" >
                             <Text
                                numberOfLines={2}
                                style={{
                                  color: "#D8CBB2",
                                  fontSize: scale(10),
                                  lineHeight: scale(16),
                                  fontWeight: "500",
                                  letterSpacing: 0,
                                }}
                                  >
                                No contestants yet. Be the first to showcase your talent!
                              </Text>
                            </View>
                          )}

                          {contestantToDisplay2  && (
                          <View
                          style = {{
                            // bottom : -spacing(15),
                            // left:4,
                            width : scale(78),
                            paddingVertical : scale(8)
                          }}
                          className = " flex-row border  border-[gold]/25 rounded-3xl justify-center items-end gap-3" >
                              <Image
                                  source={{ uri: contestantToDisplay2?.user?.profileImage?.publicUrl }}
                                  resizeMode="cover"
                                  style={{
                                    width: scale(25),
                                    height: scale(25),
                                  }}
                                  className = " z-50 rounded-full"
                                />
                                <Text
                                  numberOfLines={1}
                                  style={{
                                    color: "gold",
                                    fontSize: scale(11),
                                    // lineHeight: scale(33),
                                    fontWeight: "600",
                                    letterSpacing: -0.6,
                                  }}
                                >
                                # {contestantToDisplay2.rank}  
                                </Text>
                          </View>
                          )}

                         {contestants.length > 2 && (
                          <View
                          style = {{
                            paddingVertical : scale(8)
                          }}
                          className = " flex-row border flex-1 border-[gold]/25 rounded-3xl justify-center items-center gap-2" >
                                <Text
                                  numberOfLines={1}
                                  style={{
                                    color: "gold",
                                    fontSize: scale(12),
                                    // lineHeight: scale(33),
                                    fontWeight: "600",
                                    letterSpacing: -0.6,
                                  }}
                                >
                                + {' '} {contestants.length-2} {' '} Contestants
                                </Text>
                          </View>
                          )}
                </View>
               
               <View
               style = {{
                flex:1,
                marginBottom : spacing(16),
               }}
               className = "justify-end "
               >
                  <View
                  style = {{
                    marginTop : spacing(8),
                  }}
                    className = "  min-w -[90%] w-full rounded-xl border- [1px] sel f-start py-2  flex-row justify-start   "
                      >
                    {[
                          {
                            label: "ON STAGE",
                            value: stage.contestants.length,
                            icon: "play-box-multiple-outline",
                          },
                          {
                            label: "ROUND",
                            value: 1,
                            icon: "account-group-outline",
                          },
                          {
                            label: "STARS",
                            value: 6,
                            icon: "star",
                          },
                        ].map((stat,index) => (
                          <View 
                          className = " flex-row flex-1 justify-start  between"
                          key={stat.label}>
                           <View
                           // key={stat.label}
                           className="flex-row flex-1 items-center gap-2 justify-between">
                          
          
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 4,
                            
                              }}
                              
                            >
                              <View
                                style={{
                                  // width: 29,
                                  // height: 29,
                                  borderRadius: 10,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  backgroundColor: "rgba(232, 185, 90, 0.10)",
                                  borderWidth: 1,
                                  borderColor: "rgba(232, 185, 90, 0.14)",
                                }}
                              >
                               <Text
                                  numberOfLines={1}
                                  style={{
                                    color: "#F4F4F2",
                                    fontSize: scale(8.5),
                                    // lineHeight: spacing(16),
                                    fontWeight: "500",
                                    // letterSpacing: scale(0.25),
                                  }}  >
                                      {stat.label}
                                </Text>
                              </View>
                          
                              <Text
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.8}
                                style={{
                                  flexShrink: 1,
                                  color: "white",
                                  fontSize: scale(10),
                                  fontWeight: "700",
                                  letterSpacing: -0.3,
                                  fontVariant: ["tabular-nums"],
                                }}
                              >
                                {formatCount(stat.value)}
                              </Text>
                            </View>
                          </View>
                          { index !==2 && (
                             <View
                             className = "h-[90%] w-[1px] mr-[20%] bg-gray-400 self-center rounded-full"
                             />
                          )}
                          </View>
                        ))}
                  </View>
               </View>
        </View>

    </TouchableOpacity>
  );
};

export default StageCard;