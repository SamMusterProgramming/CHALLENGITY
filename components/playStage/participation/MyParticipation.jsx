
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
Pressable,
FlatList,
Image,
Animated,
Easing,
useWindowDimensions,
} from "react-native";

import { useGlobalContext } from "../../../context/GlobalProvider";
import TalentIconSelector from "../../common/talentIconSelector";
import CountryFlag from "../../common/CountryFlag";
import { LinearGradient } from "expo-linear-gradient";
import JoinStage from "./joinStage";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { backInQueue, deleteContestantElimination, deleteContestantQueue, deleteContestantStage, deletePerformanceQueue, deletePerformanceStage } from "../../../apiCalls/stages";
import MarqueeText from "../custom/marqueeText";
import { getTimeLapse, talentAvatar } from "../../../helper";
import { getUserTalent } from "../../../apiCalls/talents";
import EntryMenu from "../footer/entryMenu";
import { router } from "expo-router";

  
  const getId = value => {
    if (!value) return "";
    return String(value?._id || value);
  };
  
  const getVideoUri = performance =>
    performance?.video?.cdnUrl ||
    performance?.video?.signedUrl ||
    null;
  
  const getThumbnail = performance =>
    performance?.thumbnail?.publicUrl ||
    performance?.thumbnail?.url ||
    null;
  
  const getPerformanceKey = (performance, index) =>
    String(
      performance?._id ||
        performance?.video?.fileId ||
        performance?.video?.fileName ||
        getVideoUri(performance) ||
        `${performance?.date || "performance"}-${index}`
    );
  
  const formatDate = date => {
    if (!date) return "Date unavailable";
  
    const parsedDate = new Date(date);
  
    if (Number.isNaN(parsedDate.getTime())) {
      return "Date unavailable";
    }
  
    return parsedDate.toLocaleDateString("en-US", {
      month: "long",
      day: "numeric",
      year: "numeric",
    });
  };
  
  export default function MyParticipation({
    onClose,
    stage,
    setStage,
    PlayerSlot,
    volume = 1,
    setSelectedContestant ,
    userPerformances,
    height ,
    isPlaying, 
    setIsPlaying,
    setSelection
  }) {
    const { width} = useWindowDimensions();
  
    const {
      scale,
      spacing,
      user,
      showActionConfirmation,
      setUserTalents
    } = useGlobalContext();
  
    const [joinStage, setJoinStage] = useState(false);
    const [activeIndex, setActiveIndex] = useState(0);
    // const [isPlaying, setIsPlaying] = useState(false);
    const [channel , setChannel] = useState("")
    const [performanceToDelete, setPerformanceToDelete] = useState(userPerformances.length ? userPerformances[0] : null)
    const carouselRef = useRef(null);
    const [participantMenuOpen, setParticipantMenuOpen] = useState(false);
    const participantMenuAnimation = useRef(new Animated.Value(0)).current;
    const participantActionAnimations = useRef([
      new Animated.Value(0),
      new Animated.Value(0),
    ]).current;
  
    // --------------------------------------------------
    // PARTICIPATION
    // --------------------------------------------------
  
    const userId = getId(user?._id);
  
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
      ? "active"
      : queuedContestant
        ? "queued"
        : eliminatedContestant
          ? "eliminated"
          : "not-participating";
  
    const maxContestants = stage?.MAXCONTESTANTS ?? 22;
    const activeCount = stage?.contestants?.length || 0;
    const canJoinStage = activeCount < maxContestants;
    const performanceCount = myContestant?.performances.length || 0;
  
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
  
    const rank = activeContestant ?.rank || null
    const voteCount = activeContestant?.voteCount || 0
  
    // --------------------------------------------------
    // COLLECT ALL USER PERFORMANCES
    // --------------------------------------------------
  
    const matchingContestants = useMemo(() => {
      const allRecords = [
        ...(stage?.contestants || []),
        ...(stage?.queue || []),
        ...(stage?.eliminations || []),
      ];
  
      return allRecords.filter(
        contestant => getId(contestant.user_id) === userId
      );
    }, [
      stage?.contestants,
      stage?.queue,
      stage?.eliminations,
      userId,
    ]);
  
    const performances = useMemo(() => {
      const collected = [];
      const seen = new Set();
  
      matchingContestants.forEach(contestant => {
        (contestant?.performances || []).forEach(performance => {
          const identity =
            performance?._id ||
            performance?.video?.fileId ||
            performance?.video?.fileName ||
            getVideoUri(performance);
  
          if (identity) {
            const key = String(identity);
            if (seen.has(key)) return;
            seen.add(key);
          }
          collected.push(performance);
        });
      });
  
      return collected.sort((a, b) => {
        const dateA = new Date(a?.date || 0).getTime();
        const dateB = new Date(b?.date || 0).getTime();
  
        return dateB - dateA;
      });
    }, [matchingContestants]);
  
    const performanceSignature = performances
      .map((item, index) => getPerformanceKey(item, index))
      .join("|");
  
    // --------------------------------------------------
    // CAROUSEL
    // --------------------------------------------------
  
    useEffect(() => {
      setActiveIndex(0);
      setIsPlaying(false);
      requestAnimationFrame(() => {
        carouselRef.current?.scrollToOffset({
          offset: 0,
          animated: false,
        });
      });
    }, [performanceSignature]);
  
    const currentPerformance = performances[activeIndex] || null;
  
    const handleCarouselChange = useCallback(
      event => {
        const nextIndex = Math.round(
          event.nativeEvent.contentOffset.x / width
        );
  
        const safeIndex = Math.max(
          0,
          Math.min(nextIndex, performances.length - 1)
        );
  
        setActiveIndex(safeIndex);
        setPerformanceToDelete(performances[safeIndex])
        setIsPlaying(false);
      },
      [width, performances.length]
    );
  
    const togglePlayback = () => {
      if (!currentPerformance || !getVideoUri(currentPerformance)) {
        return;
      }
      setIsPlaying(current => !current);
    };
  
    // --------------------------------------------------
    // OVERLAY ANIMATIONS
    // --------------------------------------------------
  
    const topAnimation = useRef(new Animated.Value(0)).current;
    const bottomAnimation = useRef(new Animated.Value(0)).current;
  
    useEffect(() => {
      const animation = Animated.parallel([
        Animated.timing(topAnimation, {
          toValue: isPlaying || joinStage ? 1 : 0,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
  
        Animated.timing(bottomAnimation, {
          toValue: isPlaying || joinStage ? 1 : 0,
          duration: 350,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
      ]);
  
      animation.start();
  
      return () => animation.stop();
    }, [isPlaying, joinStage, topAnimation, bottomAnimation]);

    useEffect(() => {
      if (isPlaying) {
        setParticipantMenuOpen(false);
      }
    }, [isPlaying]);

    useEffect(() => {
      const shouldOpen = participantMenuOpen && !isPlaying;

      const panelAnimation = Animated.timing(participantMenuAnimation, {
        toValue: shouldOpen ? 1 : 0,
        duration: 280,
        easing: Easing.out(Easing.cubic),
        useNativeDriver: false,
      });

      const itemAnimations = participantActionAnimations.map(
        (animation, index) =>
          Animated.timing(animation, {
            toValue: shouldOpen ? 1 : 0,
            duration: 230,
            delay: shouldOpen ? 90 + index * 110 : 0,
            easing: Easing.out(Easing.cubic),
            useNativeDriver: true,
          })
      );

      const animation = Animated.parallel([
        panelAnimation,
        Animated.parallel(itemAnimations),
      ]);

      animation.start();

      return () => animation.stop();
    }, [
      participantMenuOpen,
      isPlaying,
      participantMenuAnimation,
      participantActionAnimations,
    ]);

    const participantMenuHeight = participantMenuAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, scale(108)],
    });

    const participantMenuOpacity = participantMenuAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 1],
    });

    const participantMenuArrowRotation = participantMenuAnimation.interpolate({
      inputRange: [0, 1],
      outputRange: ["0deg", "-90deg"],
    });

  
    const topOverlayStyle = {
      opacity: topAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
      transform: [
        {
          translateY: topAnimation.interpolate({
            inputRange: [0, 1],
            outputRange: [0, -260],
          }),
        },
      ],
    };
  
    const bottomOverlayStyle = {
      opacity: bottomAnimation.interpolate({
        inputRange: [0, 1],
        outputRange: [1, 0],
      }),
      transform: [
        {
          translateY: bottomAnimation.interpolate({
            inputRange: [0, 1],
            outputRange: [0, 300],
          }),
        },
      ],
    };
  
    // --------------------------------------------------
    // ACTIONS
    // --------------------------------------------------
  
    const handleTalentParticipation  = () => {
         setJoinStage(true)
         if(performanceCount > 0) setChannel("add")
         else canJoinStage ? setChannel("stage") : setChannel("queue")
    }
    
    const handleDeleteContestantStage = async() => {
          let post_id = myContestant?._id || null;
          await deleteContestantStage(
                               stage._id,
                               {
                                user_id:user._id, 
                                post_id:post_id
                               },  
                               setStage 
                              )   
         setSelectedContestant(null) 
         getUserTalent(user._id, setUserTalents)
         onClose()
    }
       
    const handleDeleteContestantQueue = async() => {
      let post_id = stage.queue.find(c => c.user_id == user._id)._id || null; 
      if(!post_id) return 
      await deleteContestantQueue(
                           stage._id,
                           {
                            user_id:user._id, 
                            post_id:post_id
                           },
                           setStage 
                          )
    }
    
    const handleDeleteContestantElimination = async() => {
      let post_id = myContestant?._id || null; 
      if(!post_id) return 
      await deleteContestantElimination(
                                  stage._id,
                                  {
                                    user_id:user._id, 
                                    post_id:post_id
                                  },
                                  setStage , 
                                )
           getUserTalent(user._id, setUserTalents)
    }
    
    const handleDeletePerformanceStage = async() => {
        if(!performanceToDelete) return ; 
        let post_id = myContestant?._id || null;;
        if(!post_id) return ; 
        await deletePerformanceStage(
                                stage._id,
                                {
                                user_id:user._id, 
                                post_id:post_id ,
                                performanceToDelete:performanceToDelete
                                },
                                setStage,
                                setSelectedContestant
                            ) 
    }
    
    const handleDeletePerformanceQueue = async() => {
        let post_id = stage.queue.find(c => c.user_id == user._id)._id || null;
        if(!post_id) return ; 
        await deletePerformanceQueue(
                                stage._id,
                                {
                                user_id:user._id, 
                                post_id:post_id ,
                                performanceToDelete:performanceToDelete
                                },
                                setStage,
                            )
        
    }
    
    const handleBackInQueue = async() => {
      let post_id = stage.eliminations?.find(c => c.user_id == user._id)._id || null;
      if(!post_id) return ; 
      await backInQueue(
                              stage._id,
                              {
                              user_id:user._id, 
                              post_id:post_id ,
                              },
                              setStage,
                          )
      getUserTalent(user._id, setUserTalents)
    }



    const actionType = (type) => {

        const confirmations = {

          DeletePerformanceStage: {
            message: "Are you sure you want to delete this performance from the Stage",
            onConfirm: handleDeletePerformanceStage,
          },
      
          DeletePerformanceQueue: {
            message: "Are you sure you want to delete this performance from the Queue",
            onConfirm: handleDeletePerformanceQueue,
          },
      
          JoinStage: {
            message: "Are you sure you want to join the talent Contest",
            onConfirm: handleTalentParticipation,
          },
          JoinQueue: {
            message: "Are you sure you want to join the Queue",
            onConfirm: handleTalentParticipation,
          },
      
          update: {
            message: "Are you sure you want to add a performance to the Stage",
            onConfirm: handleTalentParticipation,
          },
      
          qupdate: {
            message: "Are you sure you want to add a performance to the Queue",
            onConfirm: handleTalentParticipation,
          },
      
          backInQueue: {
            message: "Are you sure you want to get back in Queue",
            onConfirm: handleBackInQueue,
          },
      
          queue: {
            message: "Are you sure you want to reserve a pot in a que",
            onConfirm: handleTalentParticipation,
          },
      
          DeleteContestantQueue: {
            message: "Are you sure you want to remove your reservation from the Queue",
            onConfirm: handleDeleteContestantQueue,
          },
      
          DeleteContestantQueue1: {
            message: "Are you sure you want this Performance. You will loose your spot in the queue",
            onConfirm: handleDeleteContestantQueue,
          },
      
          DeleteContestantStage: {
            message: "Are you sure you want to Resign from the Stage",
            onConfirm: handleDeleteContestantStage,
          },
      
          DeleteContestantStage1: {
            message: "If you delete this performance, you will automatically resign from Talent Contestant",
            onConfirm: handleDeleteContestantStage,
          },
      
          DeleteContestantElimination: {
            message: "Are you sure you want to delete your Elimination and delete all your performances",
            onConfirm: handleDeleteContestantElimination,
          },
        };
      
        const confirmation = confirmations[type];
      
        if (!confirmation) return;
      
        showActionConfirmation({
          title: "Confirm Action",
          message: confirmation.message,
          confirmText: "CONFIRM",
          cancelText: "CANCEL",
          onConfirm: confirmation.onConfirm,
        });
      };
      

  
    const hasPerformances = performances.length > 0;
  
    // --------------------------------------------------
    // VIDEO PAGE
    // --------------------------------------------------
  
    const renderPerformance = ({ item, index }) => {
      const uri = getVideoUri(item);
      const thumbnail = getThumbnail(item);
      const isActive = index === activeIndex;
     
      return (
        <View
          style={{
            width,
            height,
            backgroundColor: "#000000",
            overflow: "hidden",
          }}
        >
          {PlayerSlot && uri ? (
            <>
            <PlayerSlot
              key={getPerformanceKey(item, index)}
              uri={uri}
              volume={volume}
              isPlaying={isActive && isPlaying}
              onPlaybackEnd={() => {
                if (isActive) {
                  setIsPlaying(false);
                }
              }}
            />
            {isPlaying  && !joinStage && (
                <LinearGradient
                  pointerEvents="none"
                  colors={["transparent","rgba(0,0,0,0.7)", "rgba(0,0,0,0.9)"]}
                  style={{
                    position: "absolute",
                    bottom: 0,
                    alignSelf: "center",
                    width,
                    height: !isPlaying ? height /1.5 : height/4,
                    borderRadius: 0,
                  }}
                />
              )}
            </>
            ) : (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "#111522",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              {thumbnail ? (
                <Image
                  source={{ uri: thumbnail }}
                  resizeMode="contain"
                  style={{
                    width: "100%",
                    height: "100%",
                    position: "absolute",
                  }}
                />
              ) : null}
  
              <Text className="text-white text-sm">
                {uri
                  ? "Pass PlayerSlot to enable playback"
                  : "No video available"}
              </Text>
            </View>
          )}
            {/* TOP GRADIENT */}
        {!isPlaying && hasPerformances && (
        <LinearGradient
            pointerEvents="none"
            colors={["rgba(0,0,0,0.97)", "rgba(0,0,0,0.7)", "transparent"]}
            style={{
            position: "absolute",
            top: 0,
            alignSelf: "center",
            width,
            height: height /2,
            borderRadius: 0,
            }}
        />
        )}

           {/* nottom GRADIENT */}
        {!isPlaying  && hasPerformances &&  (
          <LinearGradient
            pointerEvents="none"
            colors={["transparent","rgba(0,0,0,0.7)", "rgba(0,0,0,0.95)"]}
            style={{
              position: "absolute",
              bottom: 0,
              alignSelf: "center",
              width,
              height: !isPlaying ? height /1.5 : height/4,
              borderRadius: 0,
            }}
          />
        )}
  
          {PlayerSlot && uri && isActive && (
            <Pressable
              onPress={togglePlayback}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: "center",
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
        </View>
      );
    };



    const menuActions = [
      {
        key: "stage",
        icon:
          status === "active"
            ? "account-remove-outline"
            : status === "queued"
              ? "account-clock-outline"
              : status === "eliminated"
                ? "account-off-outline"
                : "account-plus-outline",
        onPress: () => {
          switch (status) {
            case "active":
              return actionType("DeleteContestantStage");
            case "queued":
              return actionType("DeleteContestantQueue");
            case "eliminated":
              return actionType("DeleteContestantElimination");
            case "not-participating":
              return actionType(canJoinStage ? "JoinStage" : "JoinQueue");
            default:
              return;
          }
        },
        buttonData: () => {
          switch (status) {
            case "active":
              return { text: "RESIGN", color: "#101216" };
            case "queued":
              return { text: "LEAVE QUEUE", color: "#101216" };
            case "eliminated":
              return { text: "DELETE ALL", color: "#101216" };
            case "not-participating":
              return {
                text: canJoinStage ? "JOIN STAGE" : "JOIN QUEUE",
                color: "#101216",
              };
            default:
              return { text: "STAGE", color: "#101216" };
          }
        },
        lineGuardienColor: () => {
          switch (status) {
            case "active":
            case "queued":
            case "eliminated":
              return ["#D98282", "#C65F63", "#A94349"];
            case "not-participating":
              return canJoinStage
                ? ["#DDA21C", "#F4C542", "#DDA21C"]
                : ["#7299C4", "#547FAF", "#3E6595"];
            default:
              return ["#DDA21C", "#F4C542", "#DDA21C"];
          }
        },
      },
      {
        key: "performance",
        icon:
          status === "eliminated"
            ? "account-arrow-left-outline"
            : status === "not-participating"
              ? canJoinStage
                ? "account-plus-outline"
                : "account-clock-outline"
              : "video-plus-outline",
        onPress: () => {
          switch (status) {
            case "active":
              return actionType("update");
            case "queued":
              return actionType("qupdate");
            case "eliminated":
              return actionType("backInQueue");
            case "not-participating":
              return actionType(canJoinStage ? "JoinStage" : "JoinQueue");
            default:
              return;
          }
        },
        buttonData: () => {
          switch (status) {
            case "active":
            case "queued":
              return { text: "ADD PERFORMANCE", color: "#101216" };
            case "eliminated":
              return { text: "REJOIN QUEUE", color: "#101216" };
            case "not-participating":
              return {
                text: canJoinStage ? "JOIN STAGE" : "JOIN QUEUE",
                color: "#101216",
              };
            default:
              return { text: "ADD PERFORMANCE", color: "#101216" };
          }
        },
        lineGuardienColor: () => {
          switch (status) {
            case "active":
            case "queued":
              return ["#FFF1A5", "#F4C542", "#DDA21C"];
            case "eliminated":
              return ["#7299C4", "#547FAF", "#3E6595"];
            case "not-participating":
              return canJoinStage
                ? ["#FFF1A5", "#F4C542", "#DDA21C"]
                : ["#7299C4", "#547FAF", "#3E6595"];
            default:
              return ["#FFF1A5", "#F4C542", "#DDA21C"];
          }
        },
      },
    ];

    // --------------------------------------------------
    // RENDER
    // --------------------------------------------------
  
    return (
      <View
        style={{
          flex: 1,
          width: "100%",
          height: "100%",
          backgroundColor: "#000000",
        }}
      >
        {/* JOIN STAGE */}
  
        {joinStage && (
          <JoinStage
            stage={stage}
            isPlaying={isPlaying}
            setIsPlaying={setIsPlaying}
            joinStage={joinStage}
            setJoinStage={setJoinStage}
            bottom={spacing(50)}
            user={user}
            channel = { channel }
          />
        )}

  
        {/* VIDEO CAROUSEL */}
  
        {hasPerformances && ! joinStage ? (
          <FlatList
            ref={carouselRef}
            horizontal
            pagingEnabled
            data={performances}
            keyExtractor={(item, index) =>
              getPerformanceKey(item, index)
            }
            renderItem={renderPerformance}
            showsHorizontalScrollIndicator={false}
            onMomentumScrollEnd={handleCarouselChange}
            getItemLayout={(_, index) => ({
              length: width,
              offset: width * index,
              index,
            })}
            initialNumToRender={1}
            maxToRenderPerBatch={2}
            windowSize={3}
            removeClippedSubviews={false}
            style={{
              flex: 1,
              backgroundColor: "#000000",
            }}
          />
          ) : (
            !joinStage && (
                <View
                style={{
                  flex: 1,
                  width: width,
                //   backgroundColor: "#090A0D",
                  alignItems: "center",
                  justifyContent: "center",
                //   paddingHorizontal: 25,
                //   paddingVertical: 30,
                //   overflow: "hidden",
                }}  >

              
                {/* MAIN WELCOME */}
                {/* <Text
                  style={{
                    color: "#F5E8C9",
                    fontSize: scale(18),
                    fontWeight: "900",
                    textAlign: "center",
                    lineHeight: 39,
                    letterSpacing: 0.4,
                  }}
                >
                  {status === "not-participating"
                    ? "Your Stage."
                    : "Your Stage."}
                </Text>
              
                <Text
                  style={{
                    color: "#D6AD5C",
                    fontSize: scale(18),
                    fontWeight: "900",
                    textAlign: "center",
                    lineHeight: 39,
                    letterSpacing: 0.4,
                  }}
                >
                  Your Moment.
                </Text> */}
              
                {/* STAGE DETAILS */}
                <View
                  style={{
                    alignItems: "center",
                    marginBottom: scale(23),
                    paddingHorizontal: 15,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: scale(25),
                      fontWeight: "800",
                      textAlign: "center",
                    }}
                  >
                    {stage?.name || "Competition Stage"}
                  </Text>
              
                  {/* <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "center",
                      flexWrap: "wrap",
                      marginTop: 12,
                      gap: 9,
                    }}
                  >
                    <Text
                      style={{
                        color: "#D6AD5C",
                        fontSize: scale(12),
                        fontWeight: "800",
                        letterSpacing: 1,
                      }}
                    >
                      {stage?.talentType || "TALENT"}
                    </Text>
              
                    <Text style={{ color: "#806B48" }}>✦</Text>
              
                    <Text
                      style={{
                        color: "#D6AD5C",
                        fontSize: scale(12),
                        fontWeight: "800",
                        letterSpacing: 1,
                      }}
                    >
                      {stage?.region || "YOUR REGION"}
                    </Text>
                  </View> */}
                </View>
              
                <Image
                  source={{
                    uri: talentAvatar[stage.talentType?.toLowerCase()]?.publicUrl,
                  }}
                  resizeMode="cover"
                  style={{
                    // position: "absolute",
                    width: "90%",
                    height: scale(180),
                    // opacity: 0.80,
                  }}
                />

                {/* CONTESTANT CAPACITY */}
                <View
                style = {{
                    marginTop: scale(25),
                }}
                className = "flex-row items-center w-[90%] gap-2 justify-between">
                          <View
                            style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            flexWrap: "wrap",
                            gap: 9,
                            borderWidth: 1,
                            borderColor: "rgba(214,173,92,0.28)",
                            borderRadius: 30,
                            backgroundColor: "rgba(214,173,92,0.07)",
                            paddingHorizontal: 20,
                            paddingVertical: 12,
                            }}
                        >
                            <Text
                            style={{
                                color: "#D6AD5C",
                                fontSize: scale(12),
                                fontWeight: "800",
                                letterSpacing: 1,
                            }}
                            >
                            {stage?.talentType || "TALENT"}
                            </Text>
                    
                            <Text style={{ color: "#806B48" }}>✦</Text>
                    
                            <Text
                            style={{
                                color: "#D6AD5C",
                                fontSize: scale(12),
                                fontWeight: "800",
                                letterSpacing: 1,
                            }}
                            >
                            {stage?.region || "YOUR REGION"}
                            </Text>
                        </View>
                        <View
                        style={{
                            flexDirection: "row",
                            alignItems: "center",
                            justifyContent: "center",
                            paddingHorizontal: 20,
                            paddingVertical: 12,
                            borderWidth: 1,
                            borderColor: "rgba(214,173,92,0.28)",
                            borderRadius: 30,
                            backgroundColor: "rgba(214,173,92,0.07)",
                        }}
                        >
                        <Text
                            style={{
                            color: "#D6AD5C",
                            fontSize: 13,
                            fontWeight: "900",
                            }}
                        >
                            {activeCount}
                        </Text>
                    
                        <Text
                            style={{
                            color: "#B5AA98",
                            fontSize: 12,
                            marginHorizontal: 5,
                            }}
                        >
                            /
                        </Text>
                    
                        <Text
                            style={{
                            color: "#D6AD5C",
                            fontSize: 13,
                            fontWeight: "900",
                            }}
                        >
                            {maxContestants}
                        </Text>
                    
                        <Text
                            style={{
                            color: "#fff",
                            fontSize: 11,
                            marginLeft: 8,
                            letterSpacing: 0.8,
                            }}
                        >
                            STAGE CONTESTANTS
                        </Text>
                        </View>
                </View>
                <Pressable
                    onPress={() => {
                      setParticipantMenuOpen(false);
                      menuActions[0].onPress();
                    }}
                    accessibilityRole="button"
                    // accessibilityLabel={button.text}
                    style={{
                      width: "90%",
                      height: scale(38),
                      borderRadius: scale(12),
                      overflow: "hidden",
                      marginTop : spacing(25),
                      marginBottom : scale(90),
                    }}
                  >
                    <LinearGradient
                      colors ={menuActions[0].lineGuardienColor()}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        paddingHorizontal: spacing(8),
                        borderRadius: scale(12),
                      }}
                    >
                      <MaterialCommunityIcons
                        name={menuActions[0].icon}
                        size={scale(19)}
                        color={menuActions[0].buttonData().color}
                        style={{ marginRight: spacing(7) }}
                      />
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.78}
                        style={{
                          color: menuActions[0].buttonData().color,
                          fontSize: scale(10),
                          fontWeight: "900",
                          letterSpacing: 0.45,
                          textAlign: "center",
                        }}
                      >
                        {menuActions[0].buttonData().text}
                      </Text>
                    </LinearGradient>
                  </Pressable>
              
              </View>
          )
        )}
  
      
  
      

  
        {/* performance  OVERLAY */}
        {hasPerformances && (
          <Animated.View
            pointerEvents={isPlaying ? "none" : "box-none"}
            style={[
              {
                position: "absolute",
                top: scale(95),
                left: 0,
                // right: 0,
                paddingHorizontal: 20,
                // paddingTop: 35,
                paddingBottom: 35,
                zIndex: 10,
                elevation: 10,
              },
              topOverlayStyle,
            ]}
            className = "w-[100%]"
          >
            {/* PERFORMANCE INFORMATION */}
  
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "flex-end",
                marginBottom: spacing(3),
              }}
            >
              <View
                className="flex-row justify-between w-full items-center "
                // style={{ paddingRight: 12 }}
              >
                <View
                className = "w-[30%]">
                    <Text
                    style={{ fontSize: scale(9) }}
                    className="text-gold text-[10px] font-black tracking-wide"  >
                        <Text
                            style={{ fontSize: scale(8) , fontWeight : "600"}}
                            className="text-white fon t-extrabold"
                        >
                        PERFORMANCES  {activeIndex + 1} / {performances.length}
                        </Text>
                    </Text>
                </View>
                <View
                    style={{
                        flexDirection: "row",
                        justifyContent: "center",
                        gap: 6,
                        paddingHorizontal: spacing(16),
                        paddingVertical: spacing(10),
                    }}
                    className=" items-center flex-1 "
                    >
                    {performances.map((_, dotIndex) => (
                        <View
                        key={dotIndex}
                        style={{
                            width: dotIndex === activeIndex ? 7 : 7,
                            height: 7,
                            borderRadius: 10,
                            backgroundColor:
                            dotIndex === activeIndex
                                ? "gold"
                                : "rgba(255,255,255,0.4)",
                        }}
                        />
                    ))}
                </View>
                <View
                className = "w-[30%] flex-row justify-end">
                    <Text
                        style={{ fontSize: scale(9) , fontWeight : "600" }}
                        className="text-white fon t -bold mt- 1"    >
                        posted {' '}
                        <Text
                            style={{ fontSize: scale(9) , fontWeight : "500" }}
                            className="text-gray-400 fon t -bold mt- 1"    >
                                {getTimeLapse(currentPerformance?.date)} {' ago'}
                        </Text>
                    </Text>
                </View>
              </View>
             
            </View>

            {currentPerformance && (
            <View
            className="items-center w-full flex-row justify-center "
                >
                    <Pressable
                        hitSlop={12}
                        onPress={
                            () => {
                                switch (status) {
                                    case "active":
                                        if(performanceCount == 1)  actionType("DeleteContestantStage1")
                                        else actionType("DeletePerformanceStage")
                                        break;
                                    case "queued":
                                        if(performanceCount == 1) actionType("DeleteContestantQueue1")
                                            else actionType("DeletePerformanceQueue")
                                        break;
                                    default:
                                        break;
                                }
                            }
                        }
                        style={{
                        }}
                        className = "items-center " >
                       
                        <MaterialCommunityIcons
                        name="trash-can-outline"
                        size={scale(20)}
                        color="#E05252"
                        />
                    </Pressable>
            </View>
            )}
  
          </Animated.View>
        )}


        {/* top display */}
        <Animated.View
          pointerEvents={isPlaying ? "none" : "box-none"}
          style={[
            {
              position: "absolute",
              top : scale(16),
              width,
              paddingHorizontal : scale(16),
              zIndex: 10,
            },
            topOverlayStyle,
          ]}
          className="  absolute  w-full items-start"  >

            <View
            className = "flex-row flex-1">
                <View
                        className="items-center p-[2px] justify-center overflow-hidden"
                        style={{
                            width: scale(45),
                            height: scale(45),
                            borderRadius: 999,
                            backgroundColor: "gold",
                        }}
                        >
                    
                            <Image
                            source={{ uri : user.profileImage?.publicUrl }}
                            resizeMode="cover"
                            style={{
                                width: "100%",
                                height: "100%",
                                borderRadius : 999
                            }}
                            />
                    
                </View>

                <View
                className="flex-1 h-full items-start justify-end"
                style={{
                    marginLeft: scale(16),
                    height :spacing(50)
                }}
                >
                <View
                className = "flex-row justify-start w-full items-center">
                    <Text
                        numberOfLines={1}
                        style={{
                        color: "white",
                        fontSize: scale(14),
                        fontWeight: "800",
                        letterSpacing: 0.15,
                        }}
                    >
                        {user.name}  {'   '}
                    </Text>
                    <Text
                        numberOfLines={1}
                        style={{
                        color: "#c0c0c0",
                        fontSize: scale(13),
                        fontWeight: "600",
                        letterSpacing: 0.15,
                        }}
                    >
                        {user.country} {' '}
                    </Text>
                    <CountryFlag code={user.country} size={17} />
                </View>

                {/* RANK + VOTES */}
                
                {status !== "not-participating" ? (
            
                <View 
                style = {{
                    marginTop: scale(10)
                }}
                className="flex-row  ">
                        <Text
                        style={{
                            color: "gold",
                            fontSize: scale(10),
                            fontWeight: "600",
                            letterSpacing: 0.4,
                        }}
                        >
                        {rank > 3 ? "RANK" : "TOP"}{" "}
                        {rank}
                        </Text>

                        <View className="h-1 w-1 bg-white rounded-full self-center mx-3" />

                        <Text
                        style={{
                            color: "pink",
                            fontSize:  scale(10),
                            fontWeight: "600",
                            letterSpacing: 0.4,
                        }}
                        >
                        VOTES {voteCount.toLocaleString()} 
                        </Text>
                        <Text
                        style={{
                            color: "white",
                            fontSize: scale(10),
                            fontWeight: "600",
                            // letterSpacing: 0.3,
                        }}
                        >
                    {' '} |  {performanceCount === 1
                            ? "POST"
                            : "POSTS"} {' '} {performanceCount}
                        </Text>
                    </View>
                    ):(
                    <View 
                    style = {{
                        marginTop: scale(10)
                    }}
                    className="flex-row  ">
                         <Text
                            style={{
                                color: "white",
                                fontSize: scale(10),
                                fontWeight: "500",
                                letterSpacing: 0.4,
                            }}
                            >
                            JOIN THE STAGE TO COMPETE 
                        </Text>
                    </View>
                    )}

                </View>
      
                <Pressable
                  onPress={() => {
                    if(status === "not-participating" ) setSelection("stage")
                    setParticipantMenuOpen(current => !current)
                   }
                  }
                  accessibilityRole="button"
                  accessibilityLabel={
                    participantMenuOpen
                      ? "Close participation actions"
                      : "Open participation actions"
                  }
                  hitSlop={scale(6)}
                  style={{
                    width: scale(48),
                    height: scale(50),
                    marginLeft: spacing(8),
                    borderRadius: scale(14),
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: participantMenuOpen
                      ? "rgba(196,123,69,0.18)"
                      : "rgba(255,255,255,0.07)",
                    borderWidth: 1,
                    borderColor: participantMenuOpen
                      ? "rgba(196,123,69,0.45)"
                      : "rgba(255,255,255,0.10)",
                  }}
                >
                  <Animated.View
                    style={{
                      transform: [
                        { rotate: participantMenuArrowRotation },
                      ],
                    }}
                  >
                    <MaterialCommunityIcons
                      name="keyboard-return"
                      size={scale(23)}
                      color={participantMenuOpen ? "#C47B45" : "#E0E3E9"}
                    />
                  </Animated.View>
                </Pressable>
                
            </View>

        </Animated.View>

        {/* PARTICIPANT ACTION MENU */}
        <Animated.View
          pointerEvents={
            participantMenuOpen && !isPlaying ? "auto" : "none"
          }
          style={{
            position: "absolute",
            top: scale(85),
            left: scale(16),
            right: scale(16),
            height: participantMenuHeight,
            opacity: participantMenuOpacity,
            overflow: "hidden",
            zIndex: 20,
            elevation: 20,
            borderRadius: scale(16),
            backgroundColor: "rgba(10,13,19,0.77)",
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.10)",
            paddingHorizontal: spacing(8),
            paddingTop: spacing(8),
            paddingBottom: spacing(8),
            transform: [
              {
                translateY: participantMenuAnimation.interpolate({
                  inputRange: [0, 1],
                  outputRange: [-scale(9), 0],
                }),
              },
            ],
          }}
        >
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(196,123,69,0.13)",
              "rgba(196,123,69,0.025)",
              "transparent",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />

          <View
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              gap: spacing(8),
            }}
          >
            {menuActions.map((item, index) => {
              const button = item.buttonData();
              const colors = item.lineGuardienColor();
              const itemAnimation = participantActionAnimations[index];

              return (
                <Animated.View
                  key={item.key}
                  style={{
                    flex: 1,
                    opacity: itemAnimation,
                    transform: [
                      {
                        translateY: itemAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [scale(10), 0],
                        }),
                      },
                      {
                        scale: itemAnimation.interpolate({
                          inputRange: [0, 1],
                          outputRange: [0.97, 1],
                        }),
                      },
                    ],
                  }}
                >
                  <Pressable
                    onPress={() => {
                      setParticipantMenuOpen(false);
                      item.onPress();
                    }}
                    accessibilityRole="button"
                    accessibilityLabel={button.text}
                    style={{
                      width: "100%",
                      height: scale(38),
                      borderRadius: scale(12),
                      overflow: "hidden",
                    }}
                  >
                    <LinearGradient
                      colors={colors}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        paddingHorizontal: spacing(8),
                        borderRadius: scale(12),
                      }}
                    >
                      <MaterialCommunityIcons
                        name={item.icon}
                        size={scale(15)}
                        color={button.color}
                        style={{ marginRight: spacing(7) }}
                      />
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.78}
                        style={{
                          color: button.color,
                          fontSize: scale(9),
                          fontWeight: "700",
                          letterSpacing: 0.45,
                          textAlign: "center",
                        }}
                      >
                        {button.text}
                      </Text>
                    </LinearGradient>
                  </Pressable>
                </Animated.View>
              );
            })}
          </View>

          <Pressable
                    onPress={() => {
                    //   setParticipantMenuOpen(false);
                    //   item.onPress();
                    setSelection("stage")
                    }}
                    accessibilityRole="button"
                    style={{
                      width: "50%",
                      height: scale(38),
                      borderRadius: scale(12),
                      overflow: "hidden",
                      marginTop : spacing(16)
                    }}
                  >
                    <LinearGradient
                      colors={["gray", "black" , "black"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 1, y: 1 }}
                      style={{
                        flex: 1,
                        flexDirection: "row",
                        alignItems: "center",
                        justifyContent: "center",
                        paddingHorizontal: spacing(8),
                        borderRadius: scale(12),
                      }}
                    >
                      <MaterialCommunityIcons
                        name="arrow-left"
                        size={scale(15)}
                        color={"white"}
                        style={{ marginRight: spacing(7) }}
                      />
                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        minimumFontScale={0.78}
                        style={{
                          color: "white",
                          fontSize: scale(9),
                          fontWeight: "700",
                          letterSpacing: 0.45,
                          textAlign: "center",
                        }}
                      >
                        BACK TO STAGE
                      </Text>
                    </LinearGradient>
            </Pressable>
        </Animated.View>





    
      </View>
    );
  }