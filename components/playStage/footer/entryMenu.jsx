
import {
    View,
    Text,
    TouchableOpacity,
    ActivityIndicator,
    useWindowDimensions,
    Pressable,
  } from 'react-native'
  
  import React, { useMemo, useState } from 'react'
  import { MotiView } from 'moti'
  
  import {
    AntDesign,
    MaterialCommunityIcons,
  } from '@expo/vector-icons'
  
  import { router } from 'expo-router'
  
  import {
    countries,
  } from '../../../utilities/TypeData'
  
  import { useGlobalContext } from '../../../context/GlobalProvider'
  import { formatCount } from '../../../helper'
  import TalentIconSelector from '../../common/talentIconSelector'
  import CountryFlag from '../../common/CountryFlag'
  import { LinearGradient } from 'expo-linear-gradient'
  import MarqueeText from '../custom/marqueeText'
import { useSafeAreaInsets } from 'react-native-safe-area-context'
  
  
  export default function EntryMenu({
    width,
    actionType,
    status,
    canJoinStage,
    stage,
    globalRefresh,
    // refresh ,
    // setRefresh,
    onClose
  }) {
  
    const { openShare, scale, spacing , user } = useGlobalContext()

    const [menuOpen, setMenuOpen] = useState(false);

  
   const { height} = useWindowDimensions()
   const insets = useSafeAreaInsets();
    const region = countries.find(
      c => c.code === stage.region
    )
  
    const MENU_HEIGHT = ( height - insets.top )/ 3.8 
    const menuHeight = scale(160);
    // contestant status
  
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
  
 
  
    /* ---------------- STAGE COUNTS ---------------- */
  
    const contestantCount = stage.contestants?.length || 0
    const queueCount = stage.queue?.length || 0
    const eliminationCount = stage.eliminations?.length || 0
  
    const performanceCount =
      stage.contestants?.reduce(
        (total, contestant) =>
          total + (contestant.performances?.length || 0),
        0
      ) || 0
  
    /* ---------------- MENU ACTIONS ---------------- */
  
    const menuActions = [
      {
        key: "1",
        label: "Share",
        onPress: () => {
            switch (status) {
                case "active":
                   return   actionType("update")
                   break;
                case "queued":
                    return actionType("qupdate")
                    break;
                case "eliminated":
                    return actionType("backInQueue")
                    break;
                case "not-participating":
                    if(canJoinStage) return  actionType("JoinStage")
                    if(!canJoinStage) return  actionType("JoinQueue")
                    return  actionType("JoinStage")
                    break;    
                default:
                    break;
            }
        },
        buttonData : () => {
            switch (status) {
                case "active":
                   return   {
                     text : "ADD PERFORMANCE" ,
                     color : "black"
                   }
                   break;
                case "queued":
                    return   {
                        text : "ADD PERFORMANCE" ,
                        color : "black"
                      }
                    break;
                case "eliminated":
                    return   {
                        text : "REJOIN QUEUE" ,
                        color : "black"
                      }
                    break;
                case "not-participating":
                    if(canJoinStage)  return   {
                        text : "JOIN STAGE" ,
                        color : "black"
                      }
                    if(!canJoinStage)  return   {
                        text : "JOIN QUEUE" ,
                        color : "black"
                      }
                    return  actionType("JoinStage")
                    break;    
                default:
                    break;
            }
        },
        lineGuardienColor : () => {
            switch (status) {
                case "active":
                   return  [
                    "#FFF1A5",
                    "#F4C542",
                    "#DDA21C"
                  ]
                   break;
                case "queued":
                    return  [
                        "#FFF1A5",
                        "#F4C542",
                        "#DDA21C"
                      ]
                    break;
                case "eliminated":
                    return   [
                        "#7299C4",
                        "#547FAF",
                        "#3E6595",
                    ]
                    break;
                case "not-participating":
                    if(canJoinStage)  return   [ "#FFF1A5", "#F4C542", "#DDA21C" ]
                    if(!canJoinStage)  return   [ "#7299C4", "#547FAF", "#3E6595" ]
                    return [ "#FFF1A5", "#F4C542", "#DDA21C" ]
                    break;    
                default:
                      [
                        "#FFF1A5",
                        "#F4C542",
                        "#DDA21C"
                      ]
                    break;
            }
        },
        
      },
      {
        key: "2",
        label: "Share",
        onPress: () => {
            switch (status) {
                case "active":
                   return  actionType("DeleteContestantStage")
                   break;
                case "queued":
                    return actionType("DeleteContestantQueue")
                    break;
                case "eliminated":
                    return actionType("DeleteContestantElimination")
                    break;
                case "not-participating":
                    if(canJoinStage) return  actionType("JoinStage")
                    if(!canJoinStage) return  actionType("JoinQueue")
                    return  actionType("JoinStage")
                    break;    
                default:
                    break;
            }
        },
        buttonData : () => {
            switch (status) {
                case "active":
                   return   {
                     text : "RESIGN " ,
                     color : "black"
                   }
                   break;
                case "queued":
                    return   {
                        text : "LEAVE QUEUE" ,
                        color : "black"
                      }
                    break;
                case "eliminated":
                    return   {
                        text : "Delete All" ,
                        color : "black"
                      }
                    break;
                case "not-participating":
                    if(canJoinStage)  return   {
                        text : "JOIN STAGE" ,
                        color : "black"
                      }
                    if(!canJoinStage)  return   {
                        text : "JOIN QUEUE" ,
                        color : "black"
                      }
                    break;    
                default:
                    break;
            }
        },
        lineGuardienColor : () => {
            switch (status) {
                case "active":
                   return  [
                    "#D98282",
                    "#C65F63",
                    "#A94349",
                ]
                   break;
                case "queued":
                    return  [
                        "#D98282",
                        "#C65F63",
                        "#A94349",
                    ]
                    break;
                case "eliminated":
                    return   [
                        "#D98282",
                        "#C65F63",
                        "#A94349",
                    ]
                    break;
                case "not-participating":
                    if(canJoinStage)  return   [ "#000000", "#000000", "#000000" ]
                    if(!canJoinStage)  return   [ "#7299C4", "#547FAF", "#3E6595" ]
                    return [ "#FFF1A5", "#F4C542", "#DDA21C" ]
                    break;    
                default:
                      [
                        "#FFF1A5",
                        "#F4C542",
                        "#DDA21C"
                      ]
                    break;
            }
        },
        
      },

    ]

    const addPerformanceButton =  {
 
        onPress: () => {
            switch (status) {
                case "active":
                   return   actionType("update")
                   break;
                case "queued":
                    return actionType("qupdate")
                    break;
                case "eliminated":
                    return actionType("backInQueue")
                    break;
                case "not-participating":
                    if(canJoinStage) return  actionType("JoinStage")
                    if(!canJoinStage) return  actionType("JoinQueue")
                    return  actionType("JoinStage")
                    break;    
                default:
                    break;
            }
        },
        buttonData : () => {
            switch (status) {
                case "active":
                   return   {
                     text : "ADD PERFORMANCE" ,
                     color : "black"
                   }
                   break;
                case "queued":
                    return   {
                        text : "ADD PERFORMANCE" ,
                        color : "black"
                      }
                    break;
                case "eliminated":
                    return   {
                        text : "REJOIN QUEUE" ,
                        color : "black"
                      }
                    break;
                case "not-participating":
                    if(canJoinStage)  return   {
                        text : "JOIN STAGE" ,
                        color : "black"
                      }
                    if(!canJoinStage)  return   {
                        text : "JOIN QUEUE" ,
                        color : "black"
                      }
                    return  actionType("JoinStage")
                    break;    
                default:
                    break;
            }
        },
        lineGuardienColor : () => {
            switch (status) {
                case "active":
                   return  [
                    "#DDA21C",
                    "#F4C542",
                    "#DDA21C"
                  ]
                   break;
                case "queued":
                    return  [
                        "#DDA21C",
                        "#F4C542",
                        "#DDA21C"
                      ]
                    break;
                case "eliminated":
                    return   [
                        "#3E6595",
                        "#547FAF",
                        "#3E6595",
                    ]
                    break;
                case "not-participating":
                    if(canJoinStage)  return   [ "#DDA21C", "#F4C542", "#DDA21C" ]
                    if(!canJoinStage)  return   [ "#7299C4", "#547FAF", "#3E6595" ]
                    return [ "#FFF1A5", "#F4C542", "#DDA21C" ]
                    break;    
                default:
                      [
                        "#FFF1A5",
                        "#F4C542",
                        "#DDA21C"
                      ]
                    break;
            }
        },
        
      }
  
  
  
    return (
      <MotiView
        from={{
          opacity: 0,
          translateY: height * 0.3
        }}
        animate={{
          opacity: 1,
          translateY: 0
        }}
        transition={{
          type: "timing",
          duration: 450
        }}
        style={{
          height:MENU_HEIGHT,
          width,
          position: "absolute",
          bottom: 0,
          zIndex: 30,
        }}
      >
  
        {/* FULL COVER BACKGROUND */}
  
        <View
          className="flex-1 w-full bg -[black]/80 overflow-hidden"
          style={{
            height: "100%",
            paddingBottom: spacing(20)
          }} >
  
              {/* <LinearGradient
                colors={["#000000", "#E2BD68", "#000000"]}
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
                locations={[0, 0.30, 0.65, 1]}
                style={{
                  position: "absolute",
                  width: "50%",
                  height: "100%",
                }}
              />
  
              {/* MAIN CONTENT */}
  
              <View
                className="flex-1  justify-between"
                style={{
                  // paddingHorizontal: spacing(16),
                  // paddingBottom: spacing(10),
                }}
              >
  
                    {/* top menu */}
                    <View
                      style={{
                        // marginTop: spacing(12),
                        paddingHorizontal: spacing(16),
                        position: "relative",
                        zIndex: 40,
                      }}
                    >
                         {/* EXPANDING MENU PANEL */}
                        <MotiView
                        pointerEvents={menuOpen ? "auto" : "none"}
                        animate={{
                            height: menuOpen ? menuHeight - spacing(44) : 0,
                            opacity: menuOpen ? 1 : 0,
                        }}
                        transition={{
                            type: "timing",
                            duration: 260,
                        }}
                        style={{
                            position: "absolute",
                            paddingHorizontal : spacing(16),
                            top: spacing(54),
                            left: 0,
                            right: 0,
                            height: 0,
                            overflow: "hidden",
                            zIndex: 10,
                            backgroundColor: "rgba(0,0,0,0.95)",
                            borderBottomWidth: menuOpen ? 1 : 0,
                            borderBottomColor: "rgba(196,123,69,0.28)",
                        }}
                        className = "min-w-full items-center justify-center"
                        >
                        <LinearGradient
                            pointerEvents="none"
                            colors={[
                            "rgba(196,123,69,0.12)",
                            "rgba(196,123,69,0.015)",
                            "transparent",
                            ]}
                            start={{ x: 0, y: 0 }}
                            end={{ x: 0, y: 1 }}
                            style={{
                            position: "absolute",
                            top: 0,
                            left: 0,
                            right: 0,
                            height: "100%",
                            }}
                        />

                   
                                <Pressable
                                onPress= {
                                  () =>  addPerformanceButton.onPress()
                                }
                                style={{
                                    backgroundColor: addPerformanceButton.buttonData.color,
                                    borderRadius: scale(8),
                                    // paddingHorizontal: 13,
                                    paddingVertical: scale(12),
                                    // flex : 1
                                }}
                                className="border w-full items-center flex 1 bor der-[blue]/60"
                                >
                                    <LinearGradient
                                        colors={addPerformanceButton.lineGuardienColor()}
                                        start={{
                                            x: 0,
                                            y: 0,
                                        }}
                                        end={{
                                            x: 1,
                                            y: 1,
                                        }}
                                        style={{
                                            position: "absolute",
                                            top: 0,
                                            bottom: 0,
                                            left: 0,
                                            right: 0,
                                            borderRadius: scale(8),
                                        }}
                                        />
                                <Text
                                style={{
                                    fontSize: scale(10),
                                    fontWeight: "800",
                                    letterSpacing : 0.8
                                    }}
                                 className="text-black tex t-[10px] fo nt-black">
                                    { addPerformanceButton.buttonData().text}
                                </Text>
                                </Pressable>
                            
                          
                        </MotiView>

                      {/* back to stage   */}
                      <View
                        className="w-full  bg-[black]/30 flex-row gap-4 justify-between items-center"
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "space-between",
                            zIndex: 20,
                          }} >
                           

                                <TouchableOpacity
                                                activeOpacity={0.85}
                                                onPress={() => {
                                                onClose();
                                                }}
                                                className="flex-row items-center gap-4 p-2 justify-center"
                                                style={{
                                                width: Math.min(width * 0.8, scale(285)),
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
                                                    paddingVertical: spacing(13),
                                                    gap: spacing(5),
                                                }}
                                                className="border-l-2 rounded-l-full pl-4 border-t-2 border-b-2 border-[green]/30"
                                                >
                                                

                                                <Text
                                                    style={{
                                                    color: "#E5E5E5",
                                                    fontSize: scale(9),
                                                    fontWeight: "800",
                                                    letterSpacing: 1.2,
                                                    }}
                                                >
                                                   BACK TO STAGE
                                                </Text>
                                            </View>

                                            <View
                                            style={{
                                                width: "60%",
                                                overflow: "hidden",
                                                alignItems: "center",
                                            }}
                                            >
                                                 <MarqueeText
                                                    text={`YOU ARE * ${status.toUpperCase()} *   ${activeContestant ? ` .   RANKED ${activeContestant.rank} - VOTES ${activeContestant.voteCount}` : ""}`}
                                                    speed={30}
                                                    gap={15}
                                                    containerClassName="w-full justify-end"
                                                    textClassName="text-white text-xs font-semibold"
                                                    containerStyle={{}}
                                                />
                                            </View>
                                </TouchableOpacity>
                                  {/* BURGER BUTTON */}

                                <TouchableOpacity
                                    activeOpacity={0.75}
                                    onPress={() => setMenuOpen(prev => !prev)}
                                    hitSlop={scale(8)}
                                    accessibilityRole="button"
                                    accessibilityLabel={
                                    menuOpen ? "Close stage menu" : "Open stage menu"
                                    }
                                    style={{
                                    alignItems: "center",
                                    justifyContent: "center",
                                    }}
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
                    </View>
  
  
  
                    {/* STAGE NAME + MARQUEE */}
                    <View
                      className=" w-full item-center mt-auto"
                      style = {{
                        marginBottom: spacing(24),
                        paddingHorizontal: spacing(16)
                      }}  >
  
                        <View
                          className="flex-row justify-between items-end w-full "  >
                          <Text
                            numberOfLines={1}
                            className="text-white"
                            style={{
                              fontSize: stage?.name?.length > 16 ? scale(15) : scale(17),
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
  
                        {/* LIMITED MARQUEE WIDTH */}
                        <View
                          style={{
                            marginTop: spacing(16),
                            width: Math.min(width * 0.8, scale(385)),
                            maxWidth: "100%",
                            // height: scale(25),
                            overflow: "hidden",
                            borderRadius: scale(6),
                            backgroundColor: "black",
                            // borderWidth: 0.6,
                            // borderColor: "rgba(214,173,92,0.25)",
                            justifyContent: "center",
                          }}
                        >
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
                                width: scale(23),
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
                                width: scale(23),
                                zIndex: 2,
                              }}
                            />
  
                            <MarqueeText
                              text="  SEMI-FINAL  ✦  4 CONTESTANTS ON STAGE  "
                              speed={30}
                              gap={25}
                              containerClassName="w-full justify-center"
                              textClassName="text-yellow-200 text-xs font-semibold"
                              containerStyle={{
                                // height: scale(25),
                                justifyContent: "center",
                              }}
                            />
  
                        </View>
  
                       
  
                    </View>
  
  
  
                   {/* region talent  */}
                    <View
                      className="flex-row items-center  justify-between"
                      style={{
                        marginBottom: spacing(12),
                        paddingHorizontal: spacing(16)
                      }}  >
  
                      <View
                        className="flex-row items-center fl ex-1"
                      >
                        <View
                          className="items-center p-1 justify-center"
                          style={{
                            borderRadius: scale(5),
                            backgroundColor: "rgba(0,0,0,0.78)",
                            // borderWidth: 1,
                            // borderColor: "rgba(231,203,131,0.32)",
                            marginRight: spacing(7),
                          }}   >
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
                              marginTop: scale(3)
                            }}
                          >
                            Talent category
                          </Text>
                        </View>
  
                      </View>
  
                      {/* REGION */}
  
                      <View
                        style={{
                          marginLeft: spacing(16)
                        }}
                        className="flex-row items-center fle x-1 justi fy-end"
                      >
                        <View
                          className="items-center p-1 justify-center"
                          style={{
                            borderRadius: scale(5),
                            backgroundColor: "rgba(0,0,0,0.78)",
                            // borderWidth: 1,
                            // borderColor: "rgba(231,203,131,0.32)",
                            marginRight: spacing(8),
                          }}
                          
                        >
                          <CountryFlag
                            code={stage.region}
                            size={scale(22)}
                          />
                        </View>
  
                        <View style={{  marginTop: scale(3) }}>
                          <Text
                            numberOfLines={1}
                            className="text-white uppercase"
                            style={{
                              fontSize: scale(11),
                              fontWeight: "800",
                              maxWidth : scale(89)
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
  
                      <View
                        className=" flex-row items-center gap-2 justify-end  flex-1"  >
                        <View
                          className="items-center gap-1"
                          style={{
                            marginHorizontal: spacing(8),
                          }}
                        >
                          <Text
                            style={{
                              color: "#Fff",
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
        </View>
      </MotiView>
    )
  }
  