import React, {
    useCallback,
    useMemo,
    useState,
    useEffect,
  } from "react";
  
  import {
    View,
    Text,
    Image,
    Animated,
    Pressable,
    FlatList,
    useWindowDimensions,
  } from "react-native";
  
  import { LinearGradient } from "expo-linear-gradient";
  import {
    ChevronDown,
    Check,
    X,
    Heart,
    Trophy,
    Users,
    ChevronRight,
    ChevronLeft,
  } from "lucide-react-native";
  
  import { getInition } from "../../../helper";
  import { useGlobalContext } from "../../../context/GlobalProvider";
  import { voteForContestant } from "../../../apiCalls/stages";
  import VoteButton from "../custom/VoteButton";
import ContestantVoteButton from "../custom/contestantVoteButton";
  
  // ------------------------------------
  // COLORS
  // ------------------------------------
  
  const COLORS = {
    white: "#F7F7F5",
    muted: "#A9B0BA",
    gold: "#DCC18A",
    dark: "#101722",
    border: "rgba(220,193,138,0.25)",
  };
  
  // ------------------------------------
  // COMPONENT
  // ------------------------------------
  
  export default function BottomContestantDisplayer({
    contestants = [],
    stage,
    position = "T" ,
    selectedContestant,
    setSelectedContestant,
    voterEntry,
    show,
    setVoterEntry,
    stageId,
    isPlaying = false,
    onPress,
    actionType
  }) {
    const { width, height } = useWindowDimensions();
    const { scale , spacing } = useGlobalContext();
  
    const [selectorOpen, setSelectorOpen] = useState(false);
  
  
    const voteCount = selectedContestant.voteCount || 0;
  
    const selectorOpacity = React.useRef(
      new Animated.Value(0)
    ).current;
  
    const selectorScale = React.useRef(
      new Animated.Value(0.97)
    ).current;
  
    // Animation for the contestant display
    const contestantTranslateY = React.useRef(
      new Animated.Value(0)
    ).current;
  
    useEffect(() => {
      Animated.timing(contestantTranslateY, {
        toValue: isPlaying ? (position =="T" ? -height/4  : height/4): (position =="T" ?  0  : height/4) ,
        duration: 400,
        useNativeDriver: true,
      }).start();
      return () => contestantTranslateY.stopAnimation();
    }, [isPlaying, height, contestantTranslateY]);
  
    // ------------------------------------
    // DATA
    // ------------------------------------
  
    const contestantList = useMemo(
      () =>
        stage?.contestants?.length
          ? stage.contestants
          : contestants,
      [stage?.contestants, contestants]
    );
  
    const currentContestant = useMemo(() => {
      if (!selectedContestant?._id) return null;
  
      return (
        contestantList.find(
          item =>
            item._id?.toString() ===
            selectedContestant._id?.toString()
        ) || selectedContestant
      );
    }, [contestantList, selectedContestant]);
  
    if (!currentContestant || !contestantList.length) {
      return null;
    }
  
    // indicator next , previous
    const currentContestantIndex = useMemo(
      () =>
        contestantList.findIndex(
          item =>
            item._id?.toString() ===
            currentContestant?._id?.toString()
        ),
      [contestantList, currentContestant]
    );
    
    const hasPreviousContestant = currentContestantIndex > 0;
    
    const hasNextContestant =
      currentContestantIndex < contestantList.length - 1;
    
    const navigateContestant = useCallback(
      direction => {
        const nextIndex = currentContestantIndex + direction;
    
        if (nextIndex < 0 || nextIndex >= contestantList.length) {
          return;
        }
        setSelectedContestant(contestantList[nextIndex]);
      },
      [currentContestantIndex, contestantList, setSelectedContestant]
    );
  
  
  // contestant infos , data
    const name =
      currentContestant?.user?.name ||
      currentContestant?.name ||
      "Contestant";
  
    const imageUri =
      currentContestant?.user?.profileImage?.publicUrl;
  
    const rank = currentContestant?.rank || "-";
    const votes = currentContestant?.votes || 0;
  
    const isVoted =
      voterEntry?.post_id?.toString() ===
      currentContestant?._id?.toString();
  
    // ------------------------------------
    // SELECTOR
    // ------------------------------------
  
    const openSelector = useCallback(() => {
      if (selectorOpen) return;
  
      setSelectorOpen(true);
  
      selectorOpacity.setValue(0);
      selectorScale.setValue(0.97);
  
      Animated.parallel([
        Animated.timing(selectorOpacity, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.spring(selectorScale, {
          toValue: 1,
          damping: 22,
          stiffness: 180,
          useNativeDriver: true,
        }),
      ]).start();
    }, [selectorOpen, selectorOpacity, selectorScale]);
  
    const closeSelector = useCallback(() => {
      Animated.parallel([
        Animated.timing(selectorOpacity, {
          toValue: 0,
          duration: 160,
          useNativeDriver: true,
        }),
        Animated.timing(selectorScale, {
          toValue: 0.97,
          duration: 160,
          useNativeDriver: true,
        }),
      ]).start(() => {
        setSelectorOpen(false);
      });
    }, [selectorOpacity, selectorScale]);
  
    const selectContestant = useCallback(
      item => {
        setSelectedContestant(item);
        closeSelector();
      },
      [setSelectedContestant, closeSelector]
    );
  
    // ------------------------------------
    // AVATAR
    // ------------------------------------
  
    const Avatar = ({ item, size }) => {
      const uri = item?.user?.profileImage?.publicUrl;
  
      return (
        <View
          className="items-center justify-center overflow-hidden"
          style={{
            width: size,
            height: size,
            borderRadius: 999,
            backgroundColor: "rgba(255,255,255,0.07)",
            borderWidth: 1,
            borderColor: "rgba(220,193,138,0.30)",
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
            />
          ) : (
            <Text
              style={{
                color: COLORS.white,
                fontSize: size * 0.34,
                fontWeight: "800",
              }}
            >
              {getInition(
                item?.user?.name || item?.name || "?"
              )}
            </Text>
          )}
        </View>
      );
    };
  
    // ------------------------------------
    // SELECTOR ITEM
    // ------------------------------------
  
    const renderContestant = ({ item }) => {
      const selected =
        item._id?.toString() ===
        currentContestant._id?.toString();
  
      return (
        <Pressable
          onPress={() => selectContestant(item)}
          className="flex-1 flex-row items-center"
          style={{
            margin: scale(4),
            padding: scale(9),
            borderRadius: scale(12),
            backgroundColor: selected
              ? "rgba(220,193,138,0.12)"
              : "rgba(255,255,255,0.045)",
            borderWidth: 1,
            borderColor: selected
              ? COLORS.border
              : "rgba(255,255,255,0.08)",
          }}
        >
          <Avatar item={item} size={scale(35)} />
  
          <View
            className="flex-1"
            style={{ marginLeft: scale(8), minWidth: 0 }}
          >
            <Text
              numberOfLines={1}
              style={{
                color: COLORS.white,
                fontSize: scale(10),
                fontWeight: "700",
              }}
            >
              {item?.user?.name || "Contestant"}
            </Text>
  
            <Text
              style={{
                color: COLORS.muted,
                fontSize: scale(9),
                marginTop: scale(4),
              }}
            >
              Rank #{item.rank || "-"} ·{" "}
              {(item.votes || 0).toLocaleString()} votes
            </Text>
          </View>
  
          {selected && (
            <Check
              size={scale(15)}
              color={COLORS.gold}
            />
          )}
        </Pressable>
      );
    };
  
    if(position == "B" && !isPlaying) return ;
  
    // ------------------------------------
    // RENDER
    // ------------------------------------
  
    return (
      <View
        pointerEvents="box-none"
        className={`absolute ${position == "T" ? "top-0" : "botto m-100"}  left-0 right-0`}
        style={{
          zIndex: 30,
          bottom : position  === "B" && height/4
        }}
      >
        <Animated.View
          pointerEvents="box-none"
          style={{
            transform: [
              { translateY:  contestantTranslateY },
            ],
          }}
        >
          {/* PREMIUM CONTESTANT CARD */}
  
          {!isPlaying && (
          <LinearGradient
            pointerEvents="none"
            colors={["rgba(0,0,0,0.8)","transparent"]}
            style={{
              position: "absolute",
              top: 0,
              alignSelf: "center",
              width,
              height: height / 2,
              borderRadius: 0,
            }}
          />
          )}
  
          {isPlaying && (
            <LinearGradient
              pointerEvents="none"
              colors={["transparent" , "rgba(0,0,0,0.8)"]}
              style={{
                position: "absolute",
                bottom: 0,
                alignSelf: "center",
                width,
                height: height / 7,
                borderRadius: 0,
              }}
            />
          )}
          
        
          <View
            className="self-start"
            style={{
              width: width,
              overflow: "hidden",
              padding: scale(10),
            }}
          >
            
            {!isPlaying && (
            <View className="flex-row w-full items-center justify-between">
           
                <View
                  className="flex-row flex-1 rou nded-3xl b g-[#171818] items-center justify-between"
                  style={{
                    padding: scale(3),
                    gap: scale(3),
                  }}
                >
                  <Pressable
                    onPress={() => navigateContestant(-1)}
                    disabled={!hasPreviousContestant}
                    hitSlop={6}
                    style={{
                      width: scale(27),
                      height: scale(27),
                      borderRadius: scale(16),
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ChevronLeft
                      size={scale(20)}
                      color={hasPreviousContestant ? COLORS.white : COLORS.muted}
                    />
                  </Pressable>
  
                  <Pressable
                            onPress={openSelector}
                            className="flex-row items-center"
                            hitSlop={8}
                          >
                            <Text
                              style={{
                                color: COLORS.white,
                                fontSize: scale(10),
                                fontWeight: "800",
                                letterSpacing: 0.4,
                              }}
                            >
                              SELECT CONTESTANT
                            </Text>
  
                            <ChevronDown
                              size={scale(16)}
                              color={COLORS.gold}
                              style={{ marginLeft: scale(3) }}
                            />
                  </Pressable>
  
                  <Pressable
                    onPress={() => navigateContestant(1)}
                    disabled={!hasNextContestant}
                    hitSlop={6}
                    style={{
                      width: scale(27),
                      height: scale(27),
                      borderRadius: scale(16),
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <ChevronRight
                      size={scale(20)}
                      color={hasNextContestant ? COLORS.white : COLORS.muted}
                    />
                  </Pressable>
              </View>
            </View>
            )}
  
            {/* IDENTITY */}
  
            <View
              className="flex-row items-center"
              style={{
                marginTop: scale(8),
                paddingBottom: scale(16),
                }} >
  
              <Avatar
                item={currentContestant}
                size={position == "T" ? scale(48) : scale(38)}
              />
  
              <View
                className="flex-1 justify-center"
                style={{
                  marginLeft: scale(11),
                  minWidth: 0,
                }}
              >
                <Text
                  numberOfLines={1}
                  style={{
                    color: COLORS.white,
                    fontSize:position == "T" ? scale(12) : scale(10),
                    fontWeight: "800",
                    letterSpacing: 0.1,
                  }}
                >
                  {name}
                </Text>
  
                <View 
                style = {{
                  marginTop: position == "T" ? spacing(11) : scale(9)
                }}
                className="flex-row mt -4 -2">
                  <Text
                    style={{
                      color: "gold",
                      fontSize: position == "T" ? scale(10) : scale(9),
                      fontWeight: "600",
                      letterSpacing: 0.4,
                    }}
                  >
                    {selectedContestant.rank > 3 ? "RANK" : "TOP"}{" "}
                    {selectedContestant.rank}
                  </Text>
  
                  <View className="h-1 w-1 bg-white self-center mx-4" />
  
                  <Text
                    style={{
                      color: "pink",
                      fontSize: position == "T" ? scale(10) : scale(9),
                      fontWeight: "600",
                      letterSpacing: 0.4,
                    }}
                  >
                    VOTES {voteCount}
                  </Text>
                </View>
              </View>
  
              <View
                style={{
                  // backgroundColor :"rgba(173, 216, 230,0.25)"
                }}
                className=" flex-row flex-1 rounded-xl justify-end items-center"
              >
                {/* <VoteButton
                  position={position}
                  isVoted={isVoted}
                  voteCount={voteCount}
                  scale= {scale}
                  spacing = {spacing}
                  onPress={() => actionType(!voterEntry ?"firstVote":
                                             voterEntry?.post_id == selectedContestant._id ? "removeVote":
                                             "changeVote")}
                  voterEntry={voterEntry}
                  selectedContestant={selectedContestant}
                /> */}
                 <ContestantVoteButton
                    scale={scale}
                    compass = {true}
                    width={scale(40)}
                    height={scale(40)}
                    isVoted={isVoted}
                    spacing={spacing}
                    onPress={() => actionType(!voterEntry ?"firstVote":
                      voterEntry?.post_id == selectedContestant._id ? "removeVote":
                      "changeVote")}
                    voterEntry={voterEntry}
                    selectedContestant={selectedContestant}
                  />
              </View>
            </View>
          </View>
        </Animated.View>
  
        {/* CONTESTANT SELECTOR */}
  
        {selectorOpen && (
          <View
            className="absolute top-0 left-0 right-0"
            style={{
              height,
              zIndex: 50,
            }}
          >
            <Animated.View
              pointerEvents="none"
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
                backgroundColor: "rgba(0,0,0,0.28)",
                opacity: selectorOpacity,
              }}
            />
  
            <Pressable
              onPress={closeSelector}
              style={{
                position: "absolute",
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            />
  
            <Animated.View
              style={{
                position: "absolute",
                top: scale(10),
                left: 0,
                width: width, // - scale(20),
                maxHeight: height * 0.52,
                opacity: selectorOpacity,
                transform: [{ scale: selectorScale }],
                backgroundColor: "rgba(0,0,0,0.88)",
                borderRadius: scale(7),
                // borderWidth: 1,
                // borderColor: COLORS.border,
                overflow: "hidden",
                elevation: 22,
              }}
            >
              <View
                style={{
                  padding: scale(14),
                  borderBottomWidth: 1,
                  borderBottomColor: "rgba(255,255,255,0.10)",
                }}
              >
                <View className="flex-row items-center justify-between">
                  <View className="flex-row items-center">
                    <Users
                      size={scale(16)}
                      color={COLORS.gold}
                    />
  
                    <Text
                      style={{
                        color: COLORS.white,
                        fontSize: scale(12),
                        fontWeight: "900",
                        letterSpacing: 1.2,
                        marginLeft: scale(8),
                      }}
                    >
                      SELECT CONTESTANT {contestantList.length}
                    </Text>
                  </View>
  
                  <Pressable
                    onPress={closeSelector}
                    hitSlop={10}
                  >
                    <X
                      size={scale(19)}
                      color={COLORS.muted}
                    />
                  </Pressable>
                </View>
  
                <Text
                  style={{
                    color: COLORS.muted,
                    fontSize: scale(9),
                    marginTop: scale(5),
                  }}
                >
                  Choose who you want to watch
                </Text>
              </View>
  
              <FlatList
                data={contestantList}
                keyExtractor={item => item._id.toString()}
                renderItem={renderContestant}
                numColumns={2}
                showsVerticalScrollIndicator={false}
                bounces={false}
                contentContainerStyle={{
                  padding: scale(5),
                }}
                columnWrapperStyle={{
                  justifyContent: "space-between",
                }}
              />
  
              {contestantList.length > 10 && (
              <View
              className = "flex-row justify-center p-4">
                  <View className="flex-row justify-center items-center">
  
                    <Text
                      style={{
                        color: "#c0c0c0",
                        fontSize: scale(10),
                        fontWeight: "600",
                        // letterSpacing: 1.2,
                      }}
                    >
                      Scroll down to reveal more
                    </Text>
                  </View>
                </View>
              )}
  
            </Animated.View>
          </View>
        )}
      </View>
    );
  }
  