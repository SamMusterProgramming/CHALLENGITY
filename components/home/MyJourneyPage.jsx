
import React, { useCallback, useEffect, useState } from "react";
import {
  View,
  Text,
  Image,
  FlatList,
  Pressable,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  Platform,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useGlobalContext } from "../../context/GlobalProvider";
import { getuserJournal } from "../../apiCalls/user";
import StageCard from "../identityProfile/components/profileSpace/legacy/stage/stageCard/stageCard";
import ArenaCard from "../discovery/cards/ArenaCard";
import FeaturedCard from "../discovery/cards/FeaturedCard";

export default function MyJourneyPage({ onScroll }) {
  const { user, scale, spacing } = useGlobalContext();

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const containerWidth = width * 0.94;
  const CARD_WIDTH = width * 0.94;

  const [journal, setJournal] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // ----------------------------------------
  // FETCH JOURNAL
  // ----------------------------------------

  const fetchJournal = useCallback(async (isRefresh = false) => {
    if (!user?._id) return;

    try {
      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      const response = await getuserJournal(user._id);
      const data = response?.data ?? response;

      const entries = Array.isArray(data)
        ? data
        : data?.journals || [];

      setJournal(entries);
    } catch (error) {
      console.error("Journal loading failed:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [user?._id]);

  useEffect(() => {
    fetchJournal();
  }, [fetchJournal]);

  // ----------------------------------------
  // NAVIGATION
  // ----------------------------------------

  const openArena = (entry) => {
    const arena = entry?.arena || entry;

    if (!arena?._id) return;

    router.push({
      pathname: "/arenaDisplayer",
      params: {
        arena_id: arena._id,
      },
    });
  };

  const openStage = (entry) => {
    const stage = entry?.stage;

    if (!stage?._id) return;

    router.push({
      pathname: "TalentContestRoom",
      params: {
        region: stage.region,
        selectedTalent: stage.name,
        startIntroduction: "true",
        showGo: "true",
        location: "contest",
        contestant_id:
          entry?.contestant?.user_id?.toString() || user?._id,
        startPlayer: "true",
      },
    });
  };

  //play performance 

  const playperformance = (arena , post) =>{
    let refactoredPosts = [];
    arena.posts.map((p) => {
      const post = {
        ...p,
        arenaName: arena.arenaName,
        talentType: arena.talentType,
        region: arena.region,
        profileImage: arena.profileImage,
      };
      refactoredPosts.push(post);
    });

    const updatedPosts = [
      refactoredPosts.find(
        (p) => p._id.toString() === post._id.toString()
      ),
      ...refactoredPosts.filter(
        (p) => p._id.toString() !== post._id.toString()
      ),
    ];
    router.push({
        pathname: "/arenaPerformancePlayer",
        params: {
          selectedPostId: post._id,
          arenaPosts: JSON.stringify(updatedPosts),
          arena: JSON.stringify([]),
        },
      });
  }

  // ----------------------------------------
  // HELPERS
  // ----------------------------------------

  const getProfileImage = (profile) => {
    const image = profile?.profileImage;

    if (typeof image === "string") return image;

    return image?.publicUrl || null;
  };

  const getActivityLabel = (item) => {
    const labels = {
      post: "SHARED A POST",
      stage_joined: "JOINED A STAGE",
      arena_created: "CREATED AN ARENA",
      performance_added: "ADDED A PERFORMANCE",
      stage_completed: "COMPLETED A STAGE",
      competition_won: "WON A COMPETITION",
      achievement_earned: "EARNED AN ACHIEVEMENT",
    };

    return labels[item.type] || "JOURNAL ENTRY";
  };

  const getFormattedDate = (date) => {
    if (!date) return "";

    const created = new Date(date);

    if (Number.isNaN(created.getTime())) return "";

    const now = new Date();
    const isToday =
      created.toDateString() === now.toDateString();

    const yesterday = new Date();
    yesterday.setDate(now.getDate() - 1);

    const isYesterday =
      created.toDateString() === yesterday.toDateString();

    const time = created.toLocaleTimeString([], {
      hour: "numeric",
      minute: "2-digit",
    });

    if (isToday) return `Today · ${time}`;
    if (isYesterday) return `Yesterday · ${time}`;

    return `${created.toLocaleDateString([], {
      month: "short",
      day: "numeric",
      year:
        created.getFullYear() !== now.getFullYear()
          ? "numeric"
          : undefined,
    })} · ${time}`;
  };

  // ----------------------------------------
  // FEED HEADER
  // ----------------------------------------

  const renderFeedHeader = (item) => {
    const profile = item.author;
    const image = getProfileImage(profile);
     const isMe = item.author._id === user._id
    const activityText = item.text?.trim() || "";
  
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          // paddingHorizontal: spacing(15),
          paddingTop: spacing(11),
          paddingBottom: spacing(16),
        }}
      >
        {/* PROFILE IMAGE */}
        <View
          style={{
            width: scale(40),
            height: scale(40),
            borderRadius: scale(999),
            backgroundColor: "#211B15",
            borderWidth: 1,
            borderColor: "rgba(232,185,90,0.2)",
            overflow: "hidden",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          {image ? (
            <Image
              source={{ uri: image }}
              style={{ width: "100%", height: "100%" }}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="person"
              size={scale(20)}
              color="#E8B95A"
            />
          )}
        </View>
  
        {/* AUTHOR + ACTIVITY */}
        <View
          style={{
            flex: 1,
            marginLeft: spacing(10),
            // justifyContent: "center",
          }}
          className = "justify-end"
        >
          <Text
            numberOfLines={1}
            style={{
              color: "#F5F0E7",
              fontSize: scale(13),
              fontWeight: "800",
            }}
          >
            {isMe ? "Your Activity" : profile?.name || profile?.username || "Unknown user"}
          </Text>
  
          {activityText ? (
            <Text
              numberOfLines={2}
              style={{
                color: "#A09A90",
                fontSize: scale(10.5),
                marginTop: spacing(6),
                lineHeight: scale(14),
              }}
            >
              {activityText}
            </Text>
          ) : null}
        </View>
  
        {/* ELAPSED TIME */}
        <View
          style={{
            marginLeft: spacing(8),
            alignSelf: "flex-start",
            paddingTop: spacing(2),
          }}
        >
          <Text
            style={{
              color: "#85817A",
              fontSize: scale(9),
              fontWeight: "600",
            }}
          >
            {getFormattedDate(item.createdAt)}
          </Text>
        </View>
      </View>
    );
  };
  // ----------------------------------------
  // JOURNAL ITEM
  // ----------------------------------------

  const renderItem = ({ item, index }) => {
    const profile = item.author;
    return (
      <View
        style={{
          width: containerWidth,
          alignSelf: "center",
          marginBottom: spacing(16),
          // backgroundColor: "#100F0D",
          borderRadius: scale(19),
          // borderWidth: 1,
          // borderColor: "rgba(232,185,90,0.12)",
          overflow: "hidden",
        }}
      >
        {/* AUTHOR HEADER */}

        {renderFeedHeader(item)}

        {/* ARENA CONTENT */}

        {item.category === "arena" && (
          <View>
            {item.type == "arena_created" &&(
            <ArenaCard
              entry={item.arena}
              width={CARD_WIDTH}
              height={width / 1.1}
              onPress={openArena}
            />
            ) }
            {item.type == "performance_added" &&(
            <FeaturedCard
              entry={item.post}
              width={CARD_WIDTH}
              height={width / 1.5}
              setSelectedPost={() => playperformance(item.arena, item.post)}
            />
            )}
          </View>
        )}

        {/* STAGE CONTENT */}

        {item.category === "stage" && (
          <View>
            <StageCard
              stage={item.stage}
              profile={profile}
              width={containerWidth}
            />
          </View>
        )}

        {/* GENERIC MEDIA */}

        {item.category !== "arena" &&
          item.category !== "stage" &&
          item.media?.length > 0 && (
            <View
              style={{
                paddingHorizontal: spacing(14),
                paddingBottom: spacing(14),
              }}
            >
              {item.media.map((media, mediaIndex) => (
                <View
                  key={`${item._id}-${mediaIndex}`}
                  style={{
                    width: "100%",
                    height: width * 0.8,
                    borderRadius: scale(13),
                    overflow: "hidden",
                    marginBottom: spacing(8),
                    backgroundColor: "#211B15",
                  }}
                >
                  {media.type === "image" && (
                    <Image
                      source={{ uri: media.url }}
                      resizeMode="cover"
                      style={{
                        width: "100%",
                        height: "100%",
                      }}
                    />
                  )}

                  {media.type === "video" && (
                    <View
                      style={{
                        flex: 1,
                        alignItems: "center",
                        justifyContent: "center",
                      }}
                    >
                      <Ionicons
                        name="play-circle"
                        size={scale(45)}
                        color="#E8B95A"
                      />
                    </View>
                  )}
                </View>
              ))}
            </View>
          )}

        {/* BOTTOM ACCENT */}

        {/* <View
          style={{
            height: 1,
            backgroundColor: "rgba(232,185,90,0.10)",
            marginHorizontal: spacing(15),
          }}
        /> */}
        
        {/* <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            paddingHorizontal: spacing(16),
            paddingVertical: spacing(11),
          }}
        >
          <Text
            style={{
              color: "#77716A",
              fontSize: scale(9),
              fontWeight: "700",
              letterSpacing: 1,
            }}
          >
            ITRI JOURNAL
          </Text>

          <Ionicons
            name="ellipsis-horizontal"
            size={scale(17)}
            color="#77716A"
          />
        </View> */}
      </View>
    );
  };

  // ----------------------------------------
  // EMPTY STATE
  // ----------------------------------------

  const renderEmpty = () => (
    <View
      style={{
        minHeight: height * 0.58,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: spacing(30),
      }}
    >
      <View
        style={{
          width: scale(70),
          height: scale(70),
          borderRadius: scale(23),
          backgroundColor: "rgba(232,185,90,0.08)",
          borderWidth: 1,
          borderColor: "rgba(232,185,90,0.18)",
          alignItems: "center",
          justifyContent: "center",
          marginBottom: spacing(20),
        }}
      >
        <Ionicons
          name="book-outline"
          size={scale(31)}
          color="#D8B86A"
        />
      </View>

      <Text
        style={{
          color: "#F3EBDD",
          fontSize: scale(20),
          fontWeight: "900",
          textAlign: "center",
        }}
      >
        Your story starts here
      </Text>

      <Text
        style={{
          color: "#89837A",
          fontSize: scale(12),
          lineHeight: scale(19),
          textAlign: "center",
          marginTop: spacing(9),
          maxWidth: width * 0.75,
        }}
      >
        Every arena you create and every stage you join becomes
        part of your journey. Your moments will appear here.
      </Text>
    </View>
  );

  // ----------------------------------------
  // LOADING STATE
  // ----------------------------------------

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#080808",
          paddingTop: insets.top,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator
          size="small"
          color="#D8B86A"
        />

        <Text
          style={{
            color: "#85817A",
            fontSize: scale(11),
            marginTop: spacing(12),
          }}
        >
          Loading your journal...
        </Text>
      </View>
    );
  }

  // ----------------------------------------
  // MAIN JOURNAL
  // ----------------------------------------

  return (
    <View
      style={{
        flex: 1,
        width: "100%",
        backgroundColor: "#080808",
        paddingTop: insets.top,
      }}
    >
      {/* FIXED JOURNAL HEADER */}
      <View
        style={{
          paddingHorizontal: spacing(20),
          paddingTop: spacing(12),
          paddingBottom: spacing(16),
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <View>
            <Text
              style={{
                color: "#D8B86A",
                fontSize: scale(9),
                fontWeight: "900",
                letterSpacing: 2.5,
                marginBottom: spacing(5),
              }}
            >
              YOUR STORY
            </Text>
  
            <Text
              style={{
                color: "#F5F0E7",
                fontSize: scale(26),
                fontWeight: "900",
                letterSpacing: -0.7,
              }}
            >
              My Journal
            </Text>
          </View>
  
          <View
            style={{
              width: scale(43),
              height: scale(43),
              borderRadius: scale(15),
              backgroundColor: "#17130F",
              borderWidth: 1,
              borderColor: "rgba(232,185,90,0.20)",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="book-outline"
              size={scale(21)}
              color="#D8B86A"
            />
          </View>
        </View>
  
        <Text
          style={{
            color: "#817B73",
            fontSize: scale(11),
            marginTop: spacing(8),
          }}
        >
          A collection of your moments, milestones and performances.
        </Text>
  
        <View
          style={{
            height: 1,
            backgroundColor: "rgba(232,185,90,0.16)",
            marginTop: spacing(16),
          }}
        />
      </View>
  
      {/* SCROLLABLE JOURNAL FEED */}
      <FlatList
        data={journal}
        renderItem={renderItem}
        keyExtractor={(item) => item._id.toString()}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => fetchJournal(true)}
            tintColor="#D8B86A"
            colors={["#D8B86A"]}
          />
        }
        contentContainerStyle={{
          paddingTop: spacing(8),
          paddingBottom: height * 0.08,
          flexGrow: 1,
        }}
        ListEmptyComponent={renderEmpty}
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={5}
        updateCellsBatchingPeriod={50}
      />
    </View>
  );
}
