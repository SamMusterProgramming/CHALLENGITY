
import React, {
    useCallback,
    useEffect,
    useMemo,
    useRef,
    useState,
  } from "react";
  
  import {
    Modal,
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


  

  
  export default function MyParticipationModal({
    visible,
    onClose,
    stage,
    PlayerSlot,
    volume = 1,
    onAddPerformance,
    onRemovePerformance,
    onJoinStage,
    onJoinQueue,
    onRejoinQueue,
    onResignFromStage,
    // deleteContestant,
    
  }) {


    const { width, height } = useWindowDimensions();
    const {scale , spacing ,user , showActionConfirmation} = useGlobalContext();

    const [joinStage , setJoinStage] = useState(false)
    
  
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
  
    const currentStatus = statusConfig[status];
  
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
  
    // --------------------------------------------------
    // CAROUSEL
    // --------------------------------------------------
  
    const [activeIndex, setActiveIndex] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
  
    const carouselRef = useRef(null);
  
    const performanceSignature = performances
      .map((item, index) => getPerformanceKey(item, index))
      .join("|");
  
    useEffect(() => {
      if (!visible) {
        setIsPlaying(false);
        return;
      }
  
      setActiveIndex(0);
      setIsPlaying(false);
  
      requestAnimationFrame(() => {
        carouselRef.current?.scrollToOffset({
          offset: 0,
          animated: false,
        });
      });
    }, [visible, performanceSignature]);
  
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
  
        // Always pause when switching performances.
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
  
    const topAnimation = useRef(
      new Animated.Value(0)
    ).current;
  
    const bottomAnimation = useRef(
      new Animated.Value(0)
    ).current;
  
    useEffect(() => {
      const animation = Animated.parallel([
        Animated.timing(topAnimation, {
          toValue: isPlaying  ? 1 : 0,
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
    }, [isPlaying, topAnimation, joinStage , bottomAnimation]);
  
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
  
    const handleAddPerformance = () => {
      // TODO: IMPLEMENT ADD PERFORMANCE ACTION.
      onAddPerformance?.();
    };
  
    const handleRemovePerformance = () => {
      if (!currentPerformance) return;
      setParticipationType("DeleteContestantStage1")
      // TODO: IMPLEMENT REMOVE PERFORMANCE ACTION.
    //   onRemovePerformance?.(currentPerformance);
  
      setIsPlaying(false);
    };
  
    const handleJoinStage = () => {
      // TODO: IMPLEMENT JOIN STAGE ACTION.
      console.log("hello")
      setJoinStage(true)
      onJoinStage?.();
    };
  
    const handleJoinQueue = () => {
      // TODO: IMPLEMENT JOIN QUEUE ACTION.
      onJoinQueue?.();
    };
  
    const handleRejoinQueue = () => {
      // TODO: IMPLEMENT REJOIN QUEUE ACTION.
      onRejoinQueue?.();
    };
  
    const handleResign = () => {
      // TODO: IMPLEMENT RESIGN FROM STAGE ACTION.
      onResignFromStage?.();
    };
  
    const commentCount =
      currentPerformance?.comments?.length ??
      myContestant?.comments?.length ??
      0;
  
    // --------------------------------------------------
    // VIDEO PAGE
    //
    // IMPORTANT:
    // This function renders ONLY the video.
    // NO HEADER, NO ACTIONS, NO STATISTICS,
    // NO CAROUSEL INDICATORS.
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
            <PlayerSlot
              key={getPerformanceKey(item, index)}
              uri={uri}
              volume={volume}
              isPlaying={isActive && isPlaying}
              onPlaybackEnd={() => {
                if (isActive) {
                  setIsPlaying(false);
                }
  
                // TODO: HANDLE PLAYBACK END IF NEEDED.
              }}
            />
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
  
          {/* VIDEO TAP CONTROL */}
  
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
              {!isPlaying && (
                <View
                  style={{
                    width: 66,
                    height: 66,
                    borderRadius: 40,
                    backgroundColor: "rgba(0,0,0,0.65)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.45)",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 27,
                      marginLeft: 4,
                    }}
                  >
                    ▶
                  </Text>
                </View>
              )}
            </Pressable>
          )}
        </View>
      );
    };
  
    // --------------------------------------------------
    // FIXED OVERLAYS
    // --------------------------------------------------
  
    const hasPerformances = performances.length > 0;
  

      ////actions . create performances ...... 

  const handleTalentParticipation  = () => {
     
  }

const handleDeleteContestantStage = async() => {

      let post_id = userParticipation._id ;
      await deleteContestantStage(
                           stageData._id,
                           {
                            user_id:user._id, 
                            post_id:post_id
                           },  
                           setStageData ,
                           setUserParticipation, 
                           setIsLoading
                          )    
      setGlobalRefresh(true)
}
   
const handleDeleteContestantQueue = async() => {
  setIsModalVisible(false)
  actionType("")
  let post_id = stageData.queue.find(c => c.user_id == user._id)._id || null; 
  if(!post_id) return 
  console.log("mmm heerrre")
  await deleteContestantQueue(
                       stageData._id,
                       {
                        user_id:user._id, 
                        post_id:post_id
                       },
                       setStageData ,
                       setUserParticipation, 
                       setIsLoading
                      )
 setGlobalRefresh(true)
}

const handleDeleteContestantElimination = async() => {
  setIsModalVisible(false)
  actionType("")
  let post_id = stageData.eliminations.find(c => c.user_id == user._id)._id || null; 
  if(!post_id) return 
  await deleteContestantElimination(
                              stageData._id,
                              {
                                user_id:user._id, 
                                post_id:post_id
                              },
                              setStageData , 
                              setUserParticipation,
                              setIsLoading
                            )
  setGlobalRefresh(true)
}

const handleQueue = async() => {
 setIsModalVisible(false)
 actionType("")
 await addContestantToQue(stageData._id,
                    {
                    user_id:user._id,
                    profile_img:user.profile_img,
                    name:user.name
                    },
                    setStageData , setIsLoading
                    )
setGlobalRefresh(true)
}

const handleDeletePerformanceStage = async() => {
    setIsModalVisible(false)
    actionType("")
    let post_id = userParticipation?._id || null;;
    if(!post_id) return ; 
    await deletePerformanceStage(
                            stageData._id,
                            {
                            user_id:user._id, 
                            post_id:post_id ,
                            performanceToDelete:performanceToDelete
                            },
                            setStageData,
                            setUserParticipation,
                            setIsLoading
                        )
    setPerformanceIndex(performanceIndex == 0 ? 0 : performanceIndex - 1)
    setGlobalRefresh(true)
}

const handleDeletePerformanceQueue = async() => {
  let post_id = stageData.queue.find(c => c.user_id == user._id)._id || null;
  if(!post_id) return ; 
  await deletePerformanceQueue(
                          stageData._id,
                          {
                          user_id:user._id, 
                          post_id:post_id ,
                          performanceToDelete:performanceToDelete
                          },
                          setStageData,
                          setUserParticipation,
                          setIsLoading
                      )
  setGlobalRefresh(true)
}

const handleBackInQueue = async() => {
  setIsModalVisible(false)
  actionType("")
  let post_id = stageData.eliminations?.find(c => c.user_id == user._id)._id || null;
  if(!post_id) return ; 
  await backInQueue(
                          stageData._id,
                          {
                          user_id:user._id, 
                          post_id:post_id ,
                          },
                          setStageData,
                          setUserParticipation,
                          setIsLoading
                      )
  setGlobalRefresh(true)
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
  
      new: {
        message: "Are you sure you want to join the talent Contest",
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
        message: "Are you sure you want to Resign from Talent Contestant",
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



    return (
      <Modal
        visible={visible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => {
          setIsPlaying(false);
          onClose?.();
        }}
      >
        <View
          style={{
            flex: 1,
            width: "100%",
            height: "100%",
            backgroundColor: "#000000",
          }}
        >
          {/* ==========================================
              FULL-SCREEN VIDEO CAROUSEL
  
              ONLY THIS FLATLIST SWIPES.
              ========================================== */}

            {joinStage && (
                <JoinStage 
                stage = {stage} isPlaying={isPlaying} setIsPlaying={setIsPlaying} joinStage = {joinStage} setJoinStage = {setJoinStage}
                bottom = {50} 
                user={user}  
                />
            )}  

           {hasPerformances ? (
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
            <>
            {! joinStage && (
            <View
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "#090C13",
                alignItems: "center",
                justifyContent: "center",
                padding: 25,
              }}
            >
              <Text className="text-violet-300 text-4xl mb-4">
                ✦
              </Text>
  
              <Text className="text-white text-xl font-black text-center">
                {status === "not-participating"
                  ? "Your talent deserves a stage."
                  : "No performances yet"}
              </Text>
  
              <Text className="text-[#A0A5B2] text-sm text-center mt-3 leading-6">
                {stage?.name || "Competition Stage"}
                {"\n"}
                {stage?.talentType || "Talent"} •{" "}
                {stage?.region || "Region"}
              </Text>
  
              <Text className="text-[#A0A5B2] text-xs mt-5">
                {activeCount} / {maxContestants} contestants
              </Text>
  
              {status === "not-participating" ? (
                 
                <Pressable
                  onPress={
                    canJoinStage ? handleJoinStage : handleJoinQueue
                  }
                  style={{
                    backgroundColor: "#7042D8",
                    borderRadius: 12,
                    paddingHorizontal: 24,
                    paddingVertical: 15,
                    marginTop: 22,
                  }}
                >
                  <Text className="text-white text-xs font-black">
                    {canJoinStage ? "JOIN STAGE" : "JOIN QUEUE"}
                  </Text>
                </Pressable>

              ) : (
                <View
                  style={{
                    flexDirection: "row",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: 10,
                    marginTop: 22,
                  }}
                >
                  <Pressable
                    onPress={handleAddPerformance}
                    style={{
                      backgroundColor: "#7042D8",
                      borderRadius: 12,
                      paddingHorizontal: 20,
                      paddingVertical: 14,
                    }}
                  >
                    <Text className="text-white text-xs font-black">
                      + ADD PERFORMANCE
                    </Text>
                  </Pressable>
  
                  {status === "eliminated" && (
                    <Pressable
                      onPress={handleRejoinQueue}
                      style={{
                        backgroundColor: "#252B38",
                        borderRadius: 12,
                        paddingHorizontal: 20,
                        paddingVertical: 14,
                      }}
                    >
                      <Text className="text-white text-xs font-black">
                        REJOIN QUEUE
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}
            </View>
            )}
            </>
          )}

                {!isPlaying && (hasPerformances ) && (
                  <LinearGradient
                    pointerEvents="none"
                    colors={["rgba(0,0,0,1)", "transparent"]}
                    style={{
                      position: "absolute",
                      top : 0,
                      alignSelf: "center",
                      width,
                      height: height/1,
                      borderRadius: 0,
                    }}
                  />
                )}

                {/* {!isPlaying && (
                  <LinearGradient
                    pointerEvents="none"
                    colors={["rgba(0,0,0,1)", "transparent"]}
                    style={{
                      position: "absolute",
                      top : 0,
                      alignSelf: "center",
                      width,
                      height: height/4 ,
                      borderRadius: 0,
                    }}
                  />
                )} */}

               {!isPlaying && !joinStage &&  (
                  <LinearGradient
                    pointerEvents="none"
                    colors={["transparent", "rgba(0,0,0,1)"]}
                    style={{
                      position: "absolute",
                      bottom: 0,
                      alignSelf: "center",
                      width,
                      height: height / 2,
                      borderRadius: 0,
                    }}
                  />
                )}
  
          {/* ==========================================
              FIXED TOP OVERLAY
  
              OUTSIDE FLATLIST.
              NEVER SWIPES WITH THE VIDEO.
              ========================================== */}
  
          <Animated.View
            pointerEvents={isPlaying ? "none" : "box-none"}
            style={[
              {
                position: "absolute",
                top: 0,
                width,
                paddingTop: spacing(45),
                paddingHorizontal: 20,
                paddingBottom: 24,
                // backgroundColor: "rgba(0,0,0,0.58)",
                zIndex: 10,
                elevation: 10,
              },
              topOverlayStyle,
            ]} >
                
            <View
              style={{
                flexDirection: "col",
              }}
              className = "flex-1" >

              <View style={{ flex: 1 }}>

                <View
                className = "flex-row justify-between items-center">

                      <Text
                        style ={{
                            fontSize : scale(16)
                        }}
                        className="text-gold mt-4 font-black track ing-[2px]">
                        MY PARTICIPATION
                      </Text>
                      <Pressable
                            onPress={() => {
                            setIsPlaying(false);
                            onClose?.();
                            }}
                            hitSlop={12}
                            style={{
                            // width: 42,
                            // height: 42,
                            // borderRadius: 30,
                            backgroundColor: "rgba(255,255,255,0.14)",
                            alignItems: "center",
                            justifyContent: "center",
                            borderWidth: 1,
                            borderColor: "rgba(255,255,255,0.25)",
                            }}
                            className = "p-2 rounded-full"
                        >
                            <Text
                            style={{
                                color: "#FFFFFF",
                                fontSize: scale(25),
                                // lineHeight: 32,
                            }}
                            >
                            ×
                            </Text>
                        </Pressable>
                </View>
                  

                <View
                style = {{
                    marginTop: scale(12)
                }}
                className = "w-full mt -4"
                >
                        <View
                        className = "w-full  flex-row items-end justify-between">

                            <View
                            className = "w- full   items-start justi fy-between">
                                <Text
                                    style ={{
                                        fontSize : scale(14)
                                    }}
                                    className="text-white tex t-xl font-black ">
                                    {stage?.name || "Competition Stage"}
                                </Text>
                                <View
                                className ="flex-row gap-4 mt-4 items-center">
                                   
                                    <View
                                    className = "flex-row gap-2 items-end">
                                        <Text 
                                        style ={{
                                            fontSize : scale(12)
                                        }}
                                        className="text-white/80  mt -1">
                                            {stage?.talentType || "Talent"}
                                        </Text>
                                        <TalentIconSelector code={stage.talentType} size={scale(20)} />
                                    </View>

                                    <View
                                    className = "flex-row gap-2 items-end">
                                        <Text 
                                            style ={{
                                            fontSize : scale(12)
                                            }}
                                            className="text-white/80 text-xs mt-1">
                                                    {stage?.region || "Region"}
                                        </Text>
                                        <CountryFlag code={stage.region} size={scale(17)} />

                                    </View>
                                </View>
                            </View>

                            <View
                            className = "w- full   items-start justi fy-between">
                                     <Text
                                        style={{
                                        color: currentStatus.color,
                                        fontSize: scale(10),
                                        fontWeight: "900",
                                        // letterSpacing: 1,
                                        }}
                                    >
                                        {currentStatus.label}
                                    </Text>
                                    <View
                                    className ="flex-row gap-4 mt-4 items-center">
                                        <View
                                        className = "flex-row">
                                            <Text 
                                            style ={{
                                                fontSize : scale(12)
                                            }}
                                            className="text-white/80  mt -1">
                                              Rank 2  
                                            </Text>
                                        </View>
                                        <View
                                        className = "flex-row">
                                            <Text 
                                                style ={{
                                                fontSize : scale(12)
                                                }}
                                                className="text-white/80 text-xs mt-1">
                                                    Votes 4.6k    
                                            </Text>
                                        </View>
                                    </View>
                            </View>
                        </View>
                </View>
              </View>
  
                  {/* TOP ACTION BUTTONS */}
  
              <View
                style={{
                    flexDirection: "row",
                    // flexWrap: "wrap",
                    gap: 8,
                    marginTop: spacing(26),
                }}
                className = "justify-between"
                >
                {(status === "active" ||
                    status === "queued" ||
                    status === "eliminated") && (
                    <Pressable
                    onPress={handleAddPerformance}
                    style={{
                        // backgroundColor: "#7042D8",
                        borderRadius: 9,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                    }}
                    className = "border border-gold/50 "
                    >
                    <Text 
                    style = {{
                        fontSize : scale(11),
                        fontWeight : "600"
                    }}
                    className="text-white tex t-[10px] font-black">
                        + Add Performance
                    </Text>
                    </Pressable>
                )}
               
    
                {status === "active" && (
                    <Pressable
                    onPress={handleResign}
                    style={{
                        // backgroundColor: "rgba(255,255,255,0.13)",
                        borderRadius: 9,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                        // borderWidth: 1,
                        // borderColor: "rgba(255,255,255,0.2)",
                    }}
                    className = "border border-[red]/60 "
                    >
                    <Text  
                    style = {{
                        fontSize : scale(11),
                        fontWeight : "600"
                    }}
                    className="text-white tex t-[10px] font-black">
                        RESIGN FROM STAGE
                    </Text>
                    </Pressable>
                 )}
    
                {/* {status === "not-participating" && (
                    <Pressable
                    onPress={
                        canJoinStage ? handleJoinStage : handleJoinQueue
                    }
                    style={{
                        // borderColor: "gold",
                        borderRadius: 9,
                        paddingHorizontal: 15,
                        paddingVertical: 11,
                    }} 
                    className = "border border-gold/50 " >
                        <Text 
                        style = {{
                            fontSize : scale(10),
                            fontWeight : "600"
                        }}
                        className="text-white tex t-[10px] font-black">
                            {canJoinStage ? "JOIN STAGE" : "JOIN QUEUE"}
                        </Text>
                    </Pressable>
                 )} */}
    
                {status === "eliminated" && (
                    <Pressable
                    onPress={handleRejoinQueue}
                    style={{
                        backgroundColor: "#7042D8",
                        borderRadius: 9,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                    }}
                    className = "border border-[blue]/60 "
                    >
                    <Text className="text-white text-[10px] font-black">
                        REJOIN QUEUE
                    </Text>
                    </Pressable>
                )}
    
                {status === "queued" && (
                    <Pressable
                    onPress={handleResign}
                    style={{
                        backgroundColor: "rgba(255,255,255,0.13)",
                        borderRadius: 9,
                        paddingHorizontal: 13,
                        paddingVertical: 10,
                        borderWidth: 1,
                        borderColor: "rgba(255,255,255,0.2)",
                    }}
                    >
                    <Text className="text-white text-[10px] font-black">
                        LEAVE QUEUE
                    </Text>
                    </Pressable>
                )}
              </View>
             
            </View>
  
        
          </Animated.View>
  
          {/* ==========================================
              FIXED BOTTOM OVERLAY
  
              OUTSIDE FLATLIST.
              NEVER SWIPES WITH THE VIDEO.
              ========================================== */}
  
          {hasPerformances && (
            <Animated.View
              pointerEvents={isPlaying ? "none" : "box-none"}
              style={[
                {
                  position: "absolute",
                  bottom: scale(8),
                  left: 0,
                  right: 0,
                  paddingHorizontal: 20,
                  paddingTop: 35,
                  paddingBottom: 35,
                //   backgroundColor: "rgba(0,0,0,0.82)",
                  zIndex: 10,
                  elevation: 10,
                },
                bottomOverlayStyle,
              ]}
            >
              {/* PERFORMANCE INFORMATION */}
  
              <View
                style={{
                  flexDirection: "row",
                  justifyContent: "space-between",
                  alignItems: "flex-end",
                  marginBottom : spacing(12)
                }}
              >
                <View 
                   className = "w-[30%]"
                   style={{  paddingRight: 12 }}>

                  <Text
                    style = {{
                        fontSize : scale(8)
                    }}
                    className="text-white text-lg font-black mt-1">
                        {formatDate(currentPerformance?.date)}
                  </Text>

                  <Text 
                  style = {{
                    fontSize : scale(8)
                  }}
                  className="text-[gold] /60 text-[10px] font-black tracking-wide">
                     PERFORMANCE{'   '}
                     <Text
                      style = {{
                        fontSize : scale(8)
                      }}
                      className="text-white  font-extrabold">
                    {activeIndex + 1} / {performances.length}
                  </Text>
                  </Text>
                </View>

                {performances.length > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    // backgroundColor: "rgba(190,50,75,0.75)",
                    // borderRadius: 9,
                    paddingHorizontal: spacing(16),
                    paddingVertical: spacing(10),
                  }}
                  className = "w-[40%] h-full"
                  >
                    {performances.map((_, dotIndex) => (
                        <View
                        key={dotIndex}
                        style={{
                            width: dotIndex === activeIndex ? 13 : 6,
                            height: 6,
                            borderRadius: 10,
                            backgroundColor:
                            dotIndex === activeIndex
                                ? "gold"
                                : "rgba(255,255,255,0.4)",
                        }}
                        />
                    ))}
                </View>
                )}

                {currentPerformance && (
                <View
                className = "w-[30%] flex-row justify-end" >
                    <Pressable
                    // onPress={ () => actionType("DeleteContestantStage1") }
                    style={{
                        backgroundColor: "rgba(190,50,75,0.75)",
                        borderRadius: 9,
                        paddingHorizontal: spacing(16),
                        paddingVertical: spacing(10),
                    }}
                    className = ""
                    >
                    <Text className="text-white text-[10px] font-black">
                        DELETE
                    </Text>
                    </Pressable>
                </View>
                )}
               
              </View>
              
  
              {/* CONTESTANT STATISTICS */}
  
              <View
                style={{
                  flexDirection: "row",
                  paddingTop: 16,
                  justifyContent: "space-around",
                }}
              >
                <View style={{ alignItems: "center", flex: 1 }}>
                  <Text className="text-white text-xl font-black">
                    {myContestant?.voteCount ?? 0}
                  </Text>
  
                  <Text className="text-white/60 text-[9px] font-extrabold tracking-widest mt-1">
                    VOTES
                  </Text>
                </View>
  
                <View
                  style={{
                    width: 1,
                    backgroundColor: "rgba(255,255,255,0.18)",
                  }}
                />
  
                <View style={{ alignItems: "center", flex: 1 }}>
                  <Text className="text-white text-xl font-black">
                    {myContestant?.likes ?? 0}
                  </Text>
  
                  <Text className="text-white/60 text-[9px] font-extrabold tracking-widest mt-1">
                    LIKES
                  </Text>
                </View>
  
                <View
                  style={{
                    width: 1,
                    backgroundColor: "rgba(255,255,255,0.18)",
                  }}
                />
  
                <View style={{ alignItems: "center", flex: 1 }}>
                  <Text className="text-white text-xl font-black">
                    {commentCount}
                  </Text>
  
                  <Text className="text-white/60 text-[9px] font-extrabold tracking-widest mt-1">
                    COMMENTS
                  </Text>
                </View>
              </View>
            </Animated.View>
          )}
  
          {/* ==========================================
              CENTER PLAY / PAUSE BUTTON
  
              ALSO FIXED OVER THE VIDEO.
              ========================================== */}
  
          {hasPerformances && currentPerformance && getVideoUri(currentPerformance) && (
            <View
              pointerEvents="box-none"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                alignItems: "center",
                justifyContent: "center",
                zIndex: 5,
              }}
            >
              <Pressable
                onPress={togglePlayback}
                style={{
                  width: 62,
                  height: 62,
                  borderRadius: 40,
                  backgroundColor: isPlaying
                    ? "rgba(0,0,0,0)"
                    : "rgba(0,0,0,0.65)",
                  borderWidth: isPlaying ? 0 : 1,
                  borderColor: "rgba(255,255,255,0.4)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                {!isPlaying && (
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: 27,
                      marginLeft: 4,
                    }}
                  >
                    ▶
                  </Text>
                )}
              </Pressable>
            </View>
          )}

       



        </View>
      </Modal>
    );
  }
  