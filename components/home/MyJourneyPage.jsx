import React, {
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Text,
  Image,
  FlatList,
  ActivityIndicator,
  RefreshControl,
  useWindowDimensions,
  TouchableOpacity,
  Alert,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { router } from "expo-router";

import { useGlobalContext } from "../../context/GlobalProvider";
import {
  getJournalPerformances,
  getuserJournal,
} from "../../apiCalls/user";

import StageCard from "../identityProfile/components/profileSpace/legacy/stage/stageCard/stageCard";
import ArenaCard from "../discovery/cards/ArenaCard";
import FeaturedCard from "../discovery/cards/FeaturedCard";

export default function MyJourneyPage({ onScroll }) {
  const { user, scale, spacing } = useGlobalContext();

  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const containerWidth = width * 0.94;
  const CARD_WIDTH = width * 0.94;

  // --------------------------------------------------
  // STATE
  // --------------------------------------------------

  const [journal, setJournal] = useState([]);

  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  const [hasMore, setHasMore] = useState(true);

  // --------------------------------------------------
  // PAGINATION REFS
  // --------------------------------------------------

  const nextCursorRef = useRef(null);
  const hasMoreRef = useRef(true);
  const isFetchingRef = useRef(false);

  // Prevent duplicate playback requests for the same post.
  const playingJournalPostsRef = useRef(new Set());

  // --------------------------------------------------
  // FETCH FIRST PAGE
  // --------------------------------------------------

  const fetchJournal = useCallback(
    async (isRefresh = false) => {
      if (!user?._id || isFetchingRef.current) return;

      isFetchingRef.current = true;

      try {
        if (isRefresh) {
          setRefreshing(true);
        } else {
          setLoading(true);
        }

        const response = await getuserJournal(user._id, null);

        const data = response?.data ?? response;

        const entries = Array.isArray(data)
          ? data
          : data?.journals || [];

        const nextCursor = Array.isArray(data)
          ? null
          : data?.nextCursor ?? null;

        const moreAvailable = Array.isArray(data)
          ? false
          : Boolean(data?.hasMore);

        // Replace the existing journal with the first page.
        setJournal(entries);

        // Store pagination information.
        nextCursorRef.current = nextCursor;
        hasMoreRef.current = moreAvailable;

        setHasMore(moreAvailable);
      } catch (error) {
        console.error("Journal loading failed:", error);
      } finally {
        isFetchingRef.current = false;
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user?._id]
  );

  // --------------------------------------------------
  // LOAD MORE
  // --------------------------------------------------

  const loadMoreJournal = useCallback(async () => {
    if (!user?._id) return;

    // Prevent duplicate or unnecessary requests.
    if (isFetchingRef.current) return;
    if (!hasMoreRef.current) return;
    if (!nextCursorRef.current) return;

    isFetchingRef.current = true;
    setLoadingMore(true);

    try {
      const response = await getuserJournal(
        user._id,
        nextCursorRef.current
      );

      const data = response?.data ?? response;

      const newEntries = Array.isArray(data)
        ? data
        : data?.journals || [];

      const nextCursor = Array.isArray(data)
        ? null
        : data?.nextCursor ?? null;

      const moreAvailable = Array.isArray(data)
        ? false
        : Boolean(data?.hasMore);

      // Append new entries without duplicating existing ones.
      setJournal((previousJournal) => {
        const existingIds = new Set(
          previousJournal.map((item) => item._id?.toString())
        );

        const uniqueEntries = newEntries.filter(
          (item) => !existingIds.has(item._id?.toString())
        );

        return [...previousJournal, ...uniqueEntries];
      });

      // Update cursor for the next request.
      nextCursorRef.current = nextCursor;
      hasMoreRef.current = moreAvailable;

      setHasMore(moreAvailable);
    } catch (error) {
      console.error("Loading more journal entries failed:", error);
    } finally {
      isFetchingRef.current = false;
      setLoadingMore(false);
    }
  }, [user?._id]);

  // --------------------------------------------------
  // REFRESH
  // --------------------------------------------------

  const refreshJournal = useCallback(() => {
    if (isFetchingRef.current) return;

    // Reset pagination before fetching the first page.
    nextCursorRef.current = null;
    hasMoreRef.current = true;

    setHasMore(true);

    fetchJournal(true);
  }, [fetchJournal]);

  // --------------------------------------------------
  // INITIAL FETCH / USER CHANGE
  // --------------------------------------------------

  useEffect(() => {
    if (!user?._id) {
      setJournal([]);
      setLoading(false);
      return;
    }

    // Reset pagination for the new user.
    nextCursorRef.current = null;
    hasMoreRef.current = true;

    setHasMore(true);
    setJournal([]);
    setLoading(true);

    fetchJournal();
  }, [user?._id, fetchJournal]);

  // --------------------------------------------------
  // NAVIGATION
  // --------------------------------------------------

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

  // --------------------------------------------------
  // JOURNAL PERFORMANCE PLAYBACK
  // --------------------------------------------------

  const openPerformance = async (arena, post) => {
    if (!user?._id || !post?._id) return;

    const postId = post._id.toString();

    if (playingJournalPostsRef.current.has(postId)) return;

    playingJournalPostsRef.current.add(postId);

    try {
      // The selected Journal post already contains its arena context.
      const selectedPerformance = {
        ...post,
        arena: post.arena || arena,
      };

      // Fetch the latest eligible Arena Journal performances.
      const response = await getJournalPerformances(user._id);

      const performances =
        response?.performances ??
        response?.data?.performances ??
        [];

      // Selected performance always plays first.
      // Remove it from the fetched results to avoid duplication.
      const reorderedPerformances = [
        selectedPerformance,
        ...performances.filter(
          (performance) =>
            performance?._id?.toString() !== postId
        ),
      ];

      const playbackSession = {
        type: "journal",

        selectedPostId: postId,
        selectedPerformance,

        filters: {
          countryCode: user.country || "US",
          talentType: null,
        },

        initialData: {
          performances: reorderedPerformances,
          page: 1,
          hasMore: false,
        },

        source: {
          current: "journal",
        },
      };

      router.push({
        pathname: "/arenaPerformancePlayer",
        params: {
          playbackSession: JSON.stringify(playbackSession),
        },
      });
    } catch (error) {
      console.error(
        "Journal performance playback failed:",
        error
      );

      Alert.alert(
        "Unable to play performance",
        "We couldn't load the Journal performances. Please try again."
      );
    } finally {
      playingJournalPostsRef.current.delete(postId);
    }
  };

  // --------------------------------------------------
  // HELPERS
  // --------------------------------------------------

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

  // --------------------------------------------------
  // FEED HEADER
  // --------------------------------------------------

  const renderFeedHeader = (item) => {
    const profile = item.author;
    const image = getProfileImage(profile);

    const isMe = item.author?._id === user?._id;
    const activityText = item.text?.trim() || "";

    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          paddingTop: spacing(11),
          paddingBottom: spacing(16),
        }}
      >
        <TouchableOpacity
          onPress={() => {
            router.push({
              pathname: "/ProfileScreen",
              params: {
                profile_id: item.author?._id,
                arena_id: null,
              },
            });
          }}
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
              style={{
                width: "100%",
                height: "100%",
              }}
              resizeMode="cover"
            />
          ) : (
            <Ionicons
              name="person"
              size={scale(20)}
              color="#E8B95A"
            />
          )}
        </TouchableOpacity>

        <View
          style={{
            flex: 1,
            marginLeft: spacing(10),
          }}
          className="justify-end"
        >
          <Text
            numberOfLines={1}
            style={{
              color: "#F5F0E7",
              fontSize: scale(13),
              fontWeight: "800",
            }}
          >
            {isMe
              ? "Your Activity"
              : profile?.name || profile?.username || "Unknown user"}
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

  // --------------------------------------------------
  // JOURNAL ITEM
  // --------------------------------------------------

  const renderItem = ({ item, index }) => {
    const profile = item.author;

    return (
      <View
        style={{
          width: containerWidth,
          alignSelf: "center",
          marginBottom: spacing(16),
          borderRadius: scale(19),
          overflow: "hidden",
        }}
      >
        {renderFeedHeader(item)}

        {item.category === "arena" && (
          <View>
            {item.type == "arena_created" && (
              <ArenaCard
                entry={item.arena}
                width={CARD_WIDTH}
                height={width / 1.1}
                onPress={openArena}
              />
            )}

            {item.type == "performance_added" && (
              <FeaturedCard
                entry={item.post}
                width={CARD_WIDTH}
                height={width / 1.5}
                setSelectedPost={() =>
                  openPerformance(item.arena, item.post)
                }
              />
            )}
          </View>
        )}

        {item.category === "stage" && (
          <View>
            <StageCard
              stage={item.stage}
              profile={profile}
              width={containerWidth}
            />
          </View>
        )}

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
      </View>
    );
  };

  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------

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

  // --------------------------------------------------
  // INITIAL LOADING
  // --------------------------------------------------

  if (loading && journal.length === 0) {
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

  // --------------------------------------------------
  // MAIN UI
  // --------------------------------------------------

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
                fontSize: scale(8),
                fontWeight: "500",
                letterSpacing: 2.5,
                marginBottom: spacing(5),
              }}
            >
              DISCOVER
            </Text>

            <Text
              style={{
                color: "#F5F0E7",
                fontSize: scale(22),
                fontWeight: "900",
                letterSpacing: -0.7,
              }}
            >
              The Journal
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
          numberOfLines={2}
          style={{
            color: "#c0c0c0",
            fontSize: scale(12),
            marginTop: spacing(8),
          }}
        >
          Performances from across the world of talent
        </Text>

        <View
          style={{
            height: 1,
            backgroundColor: "rgba(232,185,90,0.16)",
            marginTop: spacing(16),
          }}
        />
      </View>

      {/* JOURNAL LIST */}

      <FlatList
        data={journal}
        renderItem={renderItem}
        keyExtractor={(item) => item._id.toString()}
        showsVerticalScrollIndicator={false}
        onScroll={onScroll}
        scrollEventThrottle={16}
        onEndReached={loadMoreJournal}
        onEndReachedThreshold={0.5}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={refreshJournal}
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
        ListFooterComponent={
          loadingMore ? (
            <View
              style={{
                paddingVertical: spacing(20),
                alignItems: "center",
              }}
            >
              <ActivityIndicator
                size="small"
                color="#D8B86A"
              />
            </View>
          ) : null
        }
        initialNumToRender={5}
        maxToRenderPerBatch={5}
        windowSize={5}
        updateCellsBatchingPeriod={50}
      />
    </View>
  );
};