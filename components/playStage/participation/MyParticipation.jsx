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
import { talentAvatar } from "../../../helper";
import { getUserTalent } from "../../../apiCalls/talents";

  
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
    height 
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
    const [isPlaying, setIsPlaying] = useState(false);
    const [channel , setChannel] = useState("")
    const [performanceToDelete, setPerformanceToDelete] = useState(userPerformances.length ? userPerformances[0] : null)
    const carouselRef = useRef(null);
  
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
          toValue: isPlaying ? 1 : 0,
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
      

    const commentCount =
      currentPerformance?.comments?.length ??
      myContestant?.comments?.length ??
      0;
  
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
                  backgroundColor: "#090A0D",
                  alignItems: "center",
                  justifyContent: "center",
                //   paddingHorizontal: 25,
                  paddingVertical: 30,
                  overflow: "hidden",
                }}  >
                {/* TALENT COVER */}
                <Image
                  source={{
                    uri: talentAvatar[stage.talentType?.toLowerCase()]?.publicUrl,
                  }}
                  resizeMode="cover"
                  style={{
                    position: "absolute",
                    width: "100%",
                    height: "100%",
                    opacity: 0.30,
                  }}
                />
              
                {/* DARK OVERLAY */}
                <View
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    top: "20%",
                    bottom: 0,
                    left: 0,
                    right: 0,
                    backgroundColor: "rgba(5,6,9,0.45)",
                  }}
                />
              
     
              
                <Text
                  style={{
                    color: "#D9B66A",
                    fontSize: 11,
                    fontWeight: "900",
                    letterSpacing: 2,
                    marginBottom: 15,
                  }}
                >
                  THE SPOTLIGHT AWAITS
                </Text>
              
                {/* MAIN WELCOME */}
                <Text
                  style={{
                    color: "#F5E8C9",
                    fontSize: scale(23),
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
                    fontSize: scale(23),
                    fontWeight: "900",
                    textAlign: "center",
                    lineHeight: 39,
                    letterSpacing: 0.4,
                  }}
                >
                  Your Moment.
                </Text>
              
                {/* STAGE DETAILS */}
                <View
                  style={{
                    alignItems: "center",
                    marginTop: scale(23),
                    paddingHorizontal: 15,
                  }}
                >
                  <Text
                    style={{
                      color: "#FFFFFF",
                      fontSize: scale(18),
                      fontWeight: "800",
                      textAlign: "center",
                    }}
                  >
                    {stage?.name || "Competition Stage"}
                  </Text>
              
                  <View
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
                  </View>
                </View>
              
                {/* GOLD DIVIDER */}
                <View
                  style={{
                    width: 75,
                    height: 1,
                    backgroundColor: "rgba(214,173,92,0.55)",
                    marginTop: 27,
                    marginBottom: 23,
                  }}
                />
              
                {/* INVITATION */}
                <View
                style = {{
                    paddingHorizontal : spacing(16)
                }} >
              
                    <Text
                    style={{
                        color: "#fff",
                        fontSize: scale(12),
                        textAlign: "center",
                        lineHeight: 22,
                        marginTop: 12,
                        paddingHorizontal: 5,
                    }}
                    >
                    Join talented contestants from your region, showcase your skills,
                    compete for recognition, and let your performance speak for itself.
                    </Text>
                </View>
                {/* CONTESTANT CAPACITY */}
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    justifyContent: "center",
                    marginTop: 30,
                    marginBottom : scale(80),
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
                    STAGE PARTICIPANTS
                  </Text>
                </View>
              
                
              </View>
          )
        )}
  
        {/* TOP GRADIENT */}
  
        {!isPlaying && hasPerformances && (
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(0,0,0,1)", "transparent"]}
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
  
        {/* BOTTOM GRADIENT */}
  
        {!isPlaying && !joinStage && (
          <LinearGradient
            pointerEvents="none"
            colors={["transparent", "rgba(0,0,0,1)"]}
            style={{
              position: "absolute",
              bottom: 0,
              alignSelf: "center",
              width,
              height: hasPerformances ? height / 1.5 : height/4,
              borderRadius: 0,
            }}
          />
        )}

        {/* header participation */}


        <Animated.View
          pointerEvents={isPlaying ? "none" : "box-none"}
          style={[
            {
              position: "absolute",
              top: scale(0),
              width,
            //   paddingTop: spacing(45),
              paddingHorizontal: 20,
              paddingBottom: 24,
              zIndex: 10,
              elevation: 10,
            },
            topOverlayStyle,
          ]}
        >
            <View className="flex-row w-full justify-between items-end">
                <Text
                  style={{ fontSize: scale(16) }}
                  className="text-gold mt-4 font-black"
                >
                  MY PARTICIPATION
                </Text>
  
                <Pressable
                  onPress={() => {
                    setIsPlaying(false);
                    onClose?.();
                  }}
                  hitSlop={12}
                  style={{
                    backgroundColor: "rgba(255,255,255,0.14)",
                    alignItems: "center",
                    justifyContent: "center",
                    // borderWidth: 1,
                    // borderColor: "rgba(255,255,255,0.25)",
                  }}
                  className="rounded-full"
                >
                  <MaterialCommunityIcons
                        name="close"
                        size={scale(25)}
                        color="#FFFFFF"
                        />
                </Pressable>
            </View>

        </Animated.View>
  
   
  
        {/* performance  OVERLAY */}
  
        {hasPerformances && (
          <Animated.View
            pointerEvents={isPlaying ? "none" : "box-none"}
            style={[
              {
                position: "absolute",
                bottom: scale(178),
                left: 0,
                right: 0,
                paddingHorizontal: 20,
                paddingTop: 35,
                paddingBottom: 35,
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
                marginBottom: spacing(12),
              }}
            >
              <View
                className="w-[30%]"
                style={{ paddingRight: 12 }}
              >
                <Text
                  style={{ fontSize: scale(8) }}
                  className="text-gray-400 font-bold mt-1"
                >
                  {formatDate(currentPerformance?.date)}
                </Text>
  
                <Text
                  style={{ fontSize: scale(8) }}
                  className="text-gold text-[10px] font-black mt-3 tracking-wide"
                >
                  PERFORMANCE{"   "}
                  <Text
                    style={{ fontSize: scale(8) }}
                    className="text-white font-extrabold"
                  >
                    {activeIndex + 1} / {performances.length}
                  </Text>
                </Text>
              </View>
  
              {performances.length > 0 && (
                <View
                  style={{
                    flexDirection: "row",
                    // alignItems: "center",
                    justifyContent: "center",
                    gap: 6,
                    paddingHorizontal: spacing(16),
                    paddingVertical: spacing(10),
                  }}
                  className="w-[40%] items-end h-full"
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
                <View className="w-[30%] flex-row justify-end">
                  <Pressable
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
                      backgroundColor: "rgba(190,50,75,0.75)",
                      borderRadius: 9,
                      paddingHorizontal: spacing(16),
                      paddingVertical: spacing(10),
                    }}
                  >
                    <Text className="text-white text-[10px] font-black">
                      DELETE
                    </Text>
                  </Pressable>
                </View>
              )}
            </View>
  
          </Animated.View>
        )}




        {/* FIXED BOTTOM OVERLAY */}
  
        <Animated.View
          pointerEvents={isPlaying ? "none" : "box-none"}
          style={[
            {
              position: "absolute",
              bottom:0,
              width,
            //   paddingTop: spacing(45),
              
              paddingBottom: scale(20),
              zIndex: 10,
              elevation: 10,
            },
            bottomOverlayStyle,
          ]}  >

            <View className="flex -1 rounded-t-3xl">

            <LinearGradient
            colors={["#00601F", "#E2BD68", "#00601F"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
                height: 3.5,
                width: "100%",
            }}
            />

        
              {/* STAGE INFORMATION */}
              <View
                style={{ marginTop: scale(16) ,paddingHorizontal: scale(16), }}
                className="w-full "
              >
                <View className="w-full flex-row items-end justify-between">
                
                  <View className="items-start justify-between">
                    <Text
                      style={{ fontSize: scale(16) }}
                      className="text-white font-black"
                    >
                      {stage?.name || "Competition Stage"}
                    </Text>
  
                    <View className="flex-row self-center justify-end gap-8 mt-6 items-end">
                     
                      <View className="flex-col gap-3 items-center">
                         <TalentIconSelector
                            code={stage?.talentType}
                            size={scale(35)}
                            />
                        <Text
                          style={{ fontSize: scale(10) ,fontWeight:"700" }}
                          className="text-white/90 uppercase"
                        >
                          {stage?.talentType || "Talent"}
                        </Text>
                      </View>
  
                      <View className="flex-col gap-3 items-center">
                        <CountryFlag
                          code={stage?.region}
                          size={scale(32)}
                        />
                         <Text
                          style={{ fontSize: scale(10) ,fontWeight:"700" }}
                          className="text-white/90"
                        >
                          {stage?.region || "Region"}
                        </Text>
                      </View>
                    </View>
                  </View>
  
                  <View className="items-end w-[40%]  justify-end">

                    <View
                    className = "flex- 1 w-full">
                    {status === "active" && (
                    <Pressable
                        onPress={
                            () => actionType("DeleteContestantStage")
                        }
                        style={{
                            borderRadius: scale(18),
                            // paddingHorizontal: 13,
                            paddingVertical: scale(10),
                        }}
                        className="w-full items-center bor der-[red]/60"
                        >
                            <LinearGradient
                                colors={[
                                    "#D98282",
                                    "#C65F63",
                                    "#A94349",
                                ]}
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
                                    borderRadius: scale(18),
                                }}
                                />
                        <Text
                            style={{
                            fontSize: scale(10),
                            fontWeight: "700",
                            }}
                            className="text-black"
                        >
                            RESIGN 
                        </Text>
                        </Pressable>
                    )}
        
                   
        
                    {status === "queued" && (
                        <Pressable
                        onPress={
                            () => actionType("DeleteContestantQueue")
                        }
                        style={{
                            backgroundColor: "rgba(255,255,255,0.13)",
                            borderRadius: scale(18),
                            paddingVertical: scale(12),
                        }}
                        className="w-full items-center bor der-[red]/60"
                        >
                        <LinearGradient
                            colors={[
                                "#D98282",
                                "#C65F63",
                                "#A94349",
                            ]}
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
                                borderRadius: scale(18),
                            }}
                            />
                        <Text
                        style={{
                            fontSize: scale(10),
                            fontWeight: "700",
                            }}
                         className="text-black te xt-[10px] fo nt-black">
                            LEAVE QUEUE
                        </Text>
                        </Pressable>
                        )}


                       {( status === "eliminated") && (
                        <Pressable
                        onPress={
                            () => {
                                actionType("DeleteContestantElimination")
                            
                            }
                        }
                        style={{
                            borderRadius: scale(18),
                            paddingVertical: scale(12),
                        }}
                        className="bo rder items-center bor der-[red]/50"
                        >
                            <LinearGradient
                                    colors={[
                                        "#D98282",
                                        "#C65F63",
                                        "#A94349",
                                    ]}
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
                                        borderRadius: scale(18),
                                    }}
                            />
                            <Text
                                style={{
                                fontSize: scale(10),
                                fontWeight: "700",
                                }}
                                className="text-black"
                            >
                                Delete All
                            </Text>
                        </Pressable>
                    )}
                    </View>

                    <View
                        style={{
                            // marginTop: spacing(11),
                            width: "90%",
                            overflow: "hidden",
                            borderRadius: 4,
                            marginTop  : scale(16) ,
                            height: scale(25),
                        }}
                        className = "self-center items-center justify-center"
                        >
                        <MarqueeText
                            text= {currentStatus.label}
                            speed={30}
                            gap={25}
                            containerClassName="w-full "
                            textClassName="text-gold text-xs font-semibold"
                            containerStyle={{
                            height: scale(25),
                            color : currentStatus.color
                            }}
                        />
                    </View>
  
                    <View className="flex-row self-center justify-between gap-4 w-[90%] items-center">
                      <View className="flex-row">
                        <Text
                          style={{ fontSize: scale(12) }}
                          className="text-white/80"
                        >
                          Rank {myContestant?.rank}
                        </Text>
                      </View>
  
                      <View className="flex-row">
                        <Text
                          style={{ fontSize: scale(12) }}
                          className="text-white/80"
                        >
                          Votes {myContestant?.voteCount}
                        </Text>
                      </View>
                    </View>
                  </View>
                </View>
              </View>
           
  
            {/* TOP ACTION BUTTONS */}
  
            <View
              style={{
                flexDirection: "row",
                gap: 8,
                marginTop: spacing(20),
                paddingHorizontal: scale(16)
              }}
              className="justify-between"
            >
              {(status === "active" ||
                status === "queued" ) && (
                <Pressable
                  onPress={
                    () => {
                        switch (status) {

                            case "active":
                               return   actionType("update")
                               break;
                            case "queued":
                                return actionType("qupdate")
                                break;
                        
                            default:
                                break;
                        }
                  
                    }
                  }
                  style={{
                    borderRadius: scale(18),
                    paddingVertical: scale(12),
                  }}
                  className="border w-full items-center border-gold/50"
                >
                  
                  <LinearGradient
                    colors={[
                      "#FFF1A5",
                      "#F4C542",
                      "#DDA21C",
                    ]}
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
                      borderRadius: scale(18),
                    }}
                  />
                  <Text
                    style={{
                      fontSize: scale(12),
                      fontWeight: "700",
                    }}
                    className="text-black"
                  >
                     Add Performance
                  </Text>
                </Pressable>
              )}


              {status === "not-participating" && (
                <Pressable
                      onPress={
                        () => {
                         if(canJoinStage) actionType("JoinStage")
                         if(!canJoinStage) actionType("JoinQueue")
                      }}
                      style={{
                        borderRadius: scale(18),
                        paddingVertical: scale(12),
                      }}
                      className="border w-full items-center border-gold/50"
                    >
                
                      <LinearGradient
                        colors={
                            canJoinStage
                            ? [ "#FFF1A5", "#F4C542", "#DDA21C" ]
                            : [ "#7299C4", "#547FAF", "#3E6595" ]
                            }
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
                          borderRadius: scale(18),
                        }}
                      />
                      <Text
                        style={{
                          fontSize: scale(12),
                          fontWeight: "700",
                        }}
                        className="text-black" >
                           {canJoinStage ? "JOIN STAGE" : "JOIN QUEUE"}
                      </Text>
                  </Pressable>
                 )}

                {status === "eliminated" && (
                        <Pressable
                        onPress={
                            () => actionType("backInQueue")
                        }
                        style={{
                            backgroundColor: "#7042D8",
                            borderRadius: scale(18),
                            paddingHorizontal: 13,
                            paddingVertical: scale(12),
                        }}
                        className="border items-center w-full bor der-[blue]/60"
                        >
                            <LinearGradient
                                colors={[
                                    "#7299C4",
                                    "#547FAF",
                                    "#3E6595",
                                ]}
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
                                    borderRadius: scale(18),
                                }}
                                />
                        <Text
                        style={{
                            fontSize: scale(10),
                            fontWeight: "700",
                            }}
                         className="text-black tex t-[10px] fo nt-black">
                            REJOIN QUEUE
                        </Text>
                        </Pressable>
                    )}
               

            
            </View>
          </View>
        </Animated.View>

    
      </View>
    );
  }