
import React, { useEffect, useRef, useState } from "react";

import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  Dimensions,
  FlatList,
  ActivityIndicator,
} from "react-native";

import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  runOnJS,
  withSpring,
  interpolate,
  Extrapolation,
} from "react-native-reanimated";

import {
  Gesture,
  GestureDetector,
} from "react-native-gesture-handler";

import { useSafeAreaInsets } from "react-native-safe-area-context";

import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";

import {
  getSearchSuggestions,
  deepSearch,
} from "../../../apiCalls/discovery";

import ArenaJourneyCard from "../../myJourney/card/ArenaJourneyCard";
import UserProfileCard from "../../profile/card/userProfileCard";
import { useGlobalContext } from "../../../context/GlobalProvider";
import StageCard from "../../discovery/cards/StageCard";
import UserCard from "../../discovery/cards/userCard";
import ArenaCard from "../../discovery/cards/ArenaCard";
import FriendCard from "../../identity/components/IdentitySpace/circle/friend/friendCard/friendCard";

const { width, height } = Dimensions.get("window");

export default function SearchDrawer({
  visible,
  onClose,
}) {
  const insets = useSafeAreaInsets();
  const drawerWidth = width;

  const translateX = useSharedValue(drawerWidth);
  const deepProgress = useSharedValue(0);
  const activeCategory = useSharedValue(0);

  const suggestionListRef = useRef(null);
  const deepListRef = useRef(null);

  // Prevent outdated requests from replacing newer results.
  const suggestionRequestId = useRef(0);
  const deepSearchRequestId = useRef(0);
  const paginationInFlight = useRef(false);

  const [focused, setFocused] = useState(false);
  const [query, setQuery] = useState("");
  const [searchMode, setSearchMode] = useState("suggestions");

  // SUGGESTION DATA
  const [suggestions, setSuggestions] = useState({
    users: [],
    arenas: [],
    stages: [],
  });

  const [searching, setSearching] = useState(false);

  // DEEP SEARCH DATA
  const [searchType, setSearchType] = useState("people");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);

  const { scale, spacing } = useGlobalContext();

  // =========================================================
  // DRAWER ANIMATION
  // =========================================================

  useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, {
        damping: 18,
        stiffness: 160,
        overshootClamping: true,
      });
    } else {
      translateX.value = withTiming(drawerWidth, {
        duration: 220,
      });
    }
  }, [visible, drawerWidth]);

  const animatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: translateX.value,
        },
      ],
    };
  });

  const closeDrawer = () => {
    translateX.value = withTiming(
      drawerWidth,
      {
        duration: 200,
      },
      () => {
        runOnJS(onClose)();
      }
    );
  };

  const panGesture = Gesture.Pan()
    .activeOffsetX([-10, 10])
    .failOffsetY([-10, 10])
    .onUpdate((event) => {
      translateX.value = Math.max(
        0,
        event.translationX
      );
    })
    .onEnd(() => {
      if (translateX.value > 120) {
        translateX.value = withTiming(
          drawerWidth,
          {
            duration: 180,
          }
        );

        runOnJS(onClose)();
      } else {
        translateX.value = withSpring(0, {
          damping: 18,
          stiffness: 160,
          overshootClamping: true,
        });
      }
    });

  // =========================================================
  // HEADER MORPH ANIMATION
  // =========================================================

  useEffect(() => {
    deepProgress.value = withTiming(
      searchMode === "deep" ? 1 : 0,
      {
        duration: 320,
      }
    );
  }, [searchMode]);

  const iconAnimatedStyle = useAnimatedStyle(() => {
    return {
      width: interpolate(
        deepProgress.value,
        [0, 1],
        [65, 0],
        Extrapolation.CLAMP
      ),
      opacity: interpolate(
        deepProgress.value,
        [0, 0.7, 1],
        [1, 0, 0],
        Extrapolation.CLAMP
      ),
      marginRight: interpolate(
        deepProgress.value,
        [0, 1],
        [18, 0],
        Extrapolation.CLAMP
      ),
      transform: [
        {
          scale: interpolate(
            deepProgress.value,
            [0, 1],
            [1, 0.65],
            Extrapolation.CLAMP
          ),
        },
      ],
    };
  });

  const heroTitleAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: interpolate(
        deepProgress.value,
        [0, 1],
        [48, 0],
        Extrapolation.CLAMP
      ),
      opacity: interpolate(
        deepProgress.value,
        [0, 0.6, 1],
        [1, 0, 0],
        Extrapolation.CLAMP
      ),
      overflow: "hidden",
    };
  });

  const deepTitleAnimatedStyle = useAnimatedStyle(() => {
    return {
      height: interpolate(
        deepProgress.value,
        [0, 1],
        [0, 36],
        Extrapolation.CLAMP
      ),
      opacity: interpolate(
        deepProgress.value,
        [0, 0.4, 1],
        [0, 0, 1],
        Extrapolation.CLAMP
      ),
      overflow: "hidden",
    };
  });

  // =========================================================
  // SUGGESTION SEARCH
  // =========================================================

  useEffect(() => {
    if (searchMode !== "suggestions") {
      return;
    }

    const searchQuery = query.trim();

    if (searchQuery.length < 2) {
      suggestionRequestId.current += 1;

      setSuggestions({
        users: [],
        arenas: [],
        stages: [],
      });

      setSearching(false);
      return;
    }

    const requestId = ++suggestionRequestId.current;

    setSearching(true);

    // Clear previous query results immediately.
    setSuggestions({
      users: [],
      arenas: [],
      stages: [],
    });

    const timeout = setTimeout(async () => {
      try {
        const data = await getSearchSuggestions(searchQuery);

        if (requestId !== suggestionRequestId.current) {
          return;
        }

        setSuggestions({
          users: data?.users || [],
          arenas: data?.arenas || [],
          stages: data?.stages || [],
        });
      } catch (error) {
        if (requestId !== suggestionRequestId.current) {
          return;
        }

        console.error("Suggestion search failed:", error);

        setSuggestions({
          users: [],
          arenas: [],
          stages: [],
        });
      } finally {
        if (requestId === suggestionRequestId.current) {
          setSearching(false);
        }
      }
    }, 300);

    return () => clearTimeout(timeout);
  }, [query, searchMode]);

  const suggestionData = [
    ...(suggestions.users || []).map((item) => ({
      ...item,
      resultType: "user",
    })),

    ...(suggestions.arenas || []).map((item) => ({
      ...item,
      resultType: "arena",
    })),

    ...(suggestions.stages || []).map((item) => ({
      ...item,
      resultType: "stage",
    })),
  ];

  // =========================================================
  // DEEP SEARCH
  // =========================================================

  const performDeepSearch = async ({
    pageNumber = 1,
    replace = true,
    requestId,
    queryValue,
    typeValue,
  }) => {
    try {
      if (replace) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await deepSearch({
        query: queryValue.trim(),
        type: typeValue,
        page: pageNumber,
        limit: 20,
      });

      // Ignore responses belonging to an older query/category.
      if (requestId !== deepSearchRequestId.current) {
        return;
      }

      const newResults = response?.results || [];

      if (replace) {
        setResults(newResults);
      } else {
        setResults((prev) => [
          ...prev,
          ...newResults,
        ]);
      }

      setPage(pageNumber);

      setHasMore(
        response?.hasMore ?? false
      );
    } catch (error) {
      if (requestId === deepSearchRequestId.current) {
        console.error("Deep search failed:", error);
      }
    } finally {
      if (requestId === deepSearchRequestId.current) {
        setLoading(false);
        setLoadingMore(false);
        paginationInFlight.current = false;
      }
    }
  };

  // A fresh deep search runs whenever the query or category changes.
  useEffect(() => {
    if (searchMode !== "deep") {
      return;
    }

    const searchQuery = query.trim();

    const requestId = ++deepSearchRequestId.current;

    paginationInFlight.current = false;

    setResults([]);
    setPage(1);
    setHasMore(true);
    setLoadingMore(false);

    if (searchQuery.length < 2) {
      setLoading(false);
      return;
    }

    setLoading(true);

    const timeout = setTimeout(() => {
      performDeepSearch({
        pageNumber: 1,
        replace: true,
        requestId,
        queryValue: searchQuery,
        typeValue: searchType,
      });
    }, 300);

    return () => {
      clearTimeout(timeout);
    };
  }, [query, searchType, searchMode]);

  // =========================================================
  // CATEGORY SELECTOR
  // =========================================================

  const searchTypes = [
    {
      id: "people",
      label: "People",
    },
    {
      id: "arenas",
      label: "Arenas",
    },
    {
      id: "stages",
      label: "Stages",
    },
  ];

  const handleFilterChange = (type) => {
    if (type === searchType) {
      return;
    }

    const selectedIndex = searchTypes.findIndex(
      (item) => item.id === type
    );

    activeCategory.value = selectedIndex;

    setSearchType(type);

    setResults([]);
    setPage(1);
    setHasMore(true);
    setLoadingMore(false);

    paginationInFlight.current = false;

    deepListRef.current?.scrollToOffset({
      offset: 0,
      animated: true,
    });
  };

  const underlineAnimatedStyle = useAnimatedStyle(() => {
    return {
      transform: [
        {
          translateX: withTiming(
            activeCategory.value * ((width - 40 - 16) / 3),
            {
              duration: 260,
            }
          ),
        },
      ],
    };
  });

  // Premium, compact bottom category pills.
  const renderCategorySelector = () => {
    return (
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          marginHorizontal: 20,
          marginTop: scale(10),
          paddingBottom: Math.max(insets.bottom, 10),
          gap: 8,
        }}
        className = "border-2 border-t-[gold]/50"
      >
       
        {searchTypes.map((item) => {
          const active = searchType === item.id;
  
          return (
            <TouchableOpacity
              key={item.id}
              activeOpacity={0.75}
              onPress={() => handleFilterChange(item.id)}
              style={{
                flex: 1,
                minHeight: scale(43),
                paddingBottom: scale(5),
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  fontSize: scale(10),
                  fontWeight: active ? "800" : "600",
                  letterSpacing: active ? 1.0 : 0.6,
                  color: active ? "#E7CD94" : "rgba(255,255,255,0.48)",
                }}
              >
                {item.label.toUpperCase()}
              </Text>
  
              {active && (
                <View
                  style={{
                    position: "absolute",
                    bottom: 6,
                    width: scale(24),
                    height: scale(1),
                    borderRadius: 2,
                    backgroundColor: "#D8B86A",
                  }}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>
    );
  };
  // =========================================================
  // DEEP SEARCH PAGINATION
  // =========================================================

  const loadMore = () => {
    if (loading || loadingMore || !hasMore) {
      return;
    }

    if (paginationInFlight.current) {
      return;
    }

    if (!query.trim()) {
      return;
    }

    paginationInFlight.current = true;

    performDeepSearch({
      pageNumber: page + 1,
      replace: false,
      requestId: deepSearchRequestId.current,
      queryValue: query.trim(),
      typeValue: searchType,
    });
  };

  // =========================================================
  // RESULT RENDERING
  // =========================================================

  const renderSuggestionResult = ({ item }) => {
    if (!item) {
      return null;
    }

    if (item.resultType === "user") {
      return (
        <View style={{ marginBottom: 20 }}>
          <UserCard
            user={item}
            width={width * 0.90}
            onPress={() => {
              // Navigate to the user's profile
            }}
            onFollowPress={() => {
              // Handle follow / unfollow
            }}
            isFollowing={false}
          />
        </View>
      );
    }

    if (item.resultType === "arena") {
      return (
        <View style={{ marginBottom: 20 }}>
          <ArenaCard
            entry={item}
            width={width * 0.90}
            height={width / 1.1}
          />
        </View>
      );
    }

    if (item.resultType === "stage") {
      return (
        <View style={{ marginBottom: 20 }}>
          <StageCard
            entry={item}
            width={width * 0.95}
            height={width / 1.1}
          />
        </View>
      );
    }

    return null;
  };

  const renderDeepResult = ({ item }) => {
    if (!item) {
      return null;
    }

    if (item.resultType === "user") {
      return (
        <View style={{ marginBottom: scale(10) }}>
          <FriendCard friend = {item} width={(width - 30 - scale(24)) / 2}
                      height = {scale(190)}  scale = {scale}/>
        </View>
      );
    }

    if (item.resultType === "arena") {
      return (
        <View style={{ marginBottom: scale(10)}}>
          <ArenaCard
            entry={item}
            width={width * 0.93}
            height={width / 1.1}
          />
        </View>
      );
    }

    if (item.resultType === "stage") {
      return (
        <View style={{ marginBottom: scale(10) }}>
          <StageCard
            entry={item}
            width={width * 0.93}
            height={width / 1.1}
          />
        </View>
      );
    }

    return null;
  };

  // =========================================================
  // SUGGESTION EMPTY STATE
  // =========================================================

  const renderSuggestionEmpty = () => {
    if (searching) {
      return null;
    }

    return (
      <View
        style={{
          height: height / 1.8,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <View
          style={{
            width: 76,
            height: 76,
            borderRadius: 38,
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(218,184,105,0.06)",
            borderWidth: 1,
            borderColor: "rgba(218,184,105,0.13)",
          }}
        >
          <Ionicons
            name="search-outline"
            size={scale(32)}
            color="rgba(218,184,105,0.55)"
          />
        </View>

        <Text
          style={{
            color: "rgba(255,255,255,0.48)",
            fontSize: scale(13),
            fontWeight: "600",
            marginTop: 17,
          }}
        >
          No suggestions found
        </Text>

        <Text
          style={{
            color: "rgba(255,255,255,0.25)",
            fontSize: scale(10),
            marginTop: 6,
          }}
        >
          Try another search
        </Text>
      </View>
    );
  };

  // =========================================================
  // DEEP SEARCH EMPTY STATE
  // =========================================================

  const renderDeepEmpty = () => {
    if (loading) {
      return null;
    }

    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: 32,
        }}
      >
        <View
          style={{
            width: 72,
            height: 72,
            alignItems: "center",
            justifyContent: "center",
            borderRadius: 22,
            backgroundColor: "rgba(218,184,105,0.07)",
            borderWidth: 1,
            borderColor: "rgba(218,184,105,0.18)",
          }}
        >
          <Ionicons
            name="search-outline"
            size={27}
            color="rgba(218,184,105,0.65)"
          />
        </View>

        <Text
          style={{
            marginTop: 20,
            fontSize: scale(15),
            fontWeight: "700",
            color: "#F0E8D8",
          }}
        >
          Nothing found
        </Text>

        <Text
          style={{
            marginTop: 9,
            textAlign: "center",
            fontSize: scale(11),
            lineHeight: 18,
            color: "rgba(255,255,255,0.38)",
          }}
        >
          No {searchType} matched "{query}"
        </Text>
      </View>
    );
  };

  // =========================================================
  // DEEP SEARCH FOOTER
  // =========================================================

  const renderDeepFooter = () => {
    if (!loadingMore) {
      return <View style={{ height: 30 }} />;
    }

    return (
      <View
        style={{
          alignItems: "center",
          paddingVertical: 26,
        }}
      >
        <ActivityIndicator
          size="small"
          color="#D8B86A"
        />

        <Text
          style={{
            marginTop: 10,
            fontSize: scale(10),
            fontWeight: "600",
            color: "rgba(255,255,255,0.35)",
          }}
        >
          Loading more...
        </Text>
      </View>
    );
  };

  // =========================================================
  // ENTER / EXIT DEEP SEARCH
  // =========================================================

  const openDeepSearch = () => {
    setSearching(false);

    setSearchMode("deep");
    setSearchType("people");

    activeCategory.value = 0;

    setResults([]);
    setPage(1);
    setHasMore(true);

    paginationInFlight.current = false;
  };

  const backToSuggestions = () => {
    deepSearchRequestId.current += 1;

    setLoading(false);
    setLoadingMore(false);

    paginationInFlight.current = false;

    setSearchMode("suggestions");
  };

  // =========================================================
  // HEADER
  // =========================================================

  const renderHeader = () => {
    return (
      <View
        style={{
          zIndex: 50,
          elevation: 50,
          paddingHorizontal: 16,
          paddingTop: 13,
          paddingBottom: 13,
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          {/* LARGE SEARCH ICON */}

          <Animated.View
            style={[
              {
                alignItems: "flex-start",
                justifyContent: "center",
                overflow: "hidden",
              },
              iconAnimatedStyle,
            ]}
          >
            <Ionicons
              name="search-outline"
              size={65}
              color="#FFE3A3"
            />
          </Animated.View>

          <View
            style={{
              flex: 1,
              justifyContent: "flex-end",
            }}
          >
            {/* ORIGINAL HEADER TITLE */}

            <Animated.View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                },
                heroTitleAnimatedStyle,
              ]}
            >
              <View
                style={{
                  flex: 1,
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: "#F5F3EF",
                    fontSize: scale(16),
                    fontWeight: "900",
                    letterSpacing: 0.4,
                  }}
                >
                  SEARCH
                </Text>

                <Text
                  numberOfLines={1}
                  style={{
                    color: "#85858D",
                    fontSize: scale(10),
                    marginTop: scale(2),
                  }}
                >
                  Find people, arenas & stages
                </Text>
              </View>

              <TouchableOpacity
                activeOpacity={0.7}
                onPress={closeDrawer}
                style={{
                  borderRadius: scale(11),
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialCommunityIcons
                  name="arrow-right"
                  size={scale(25)}
                  color="#FFE3A3"
                />
              </TouchableOpacity>
            </Animated.View>

            {/* COMPACT DEEP SEARCH HEADER */}

            <Animated.View
              style={[
                {
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                },
                deepTitleAnimatedStyle,
              ]}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <View
                  style={{
                    width: 5,
                    height: 5,
                    borderRadius: 3,
                    backgroundColor: "#D8B86A",
                  }}
                />

                <Text
                  style={{
                    color: "#D8B86A",
                    fontSize: scale(11),
                    fontWeight: "800",
                    letterSpacing: 1.5,
                  }}
                >
                  DEEP SEARCH
                </Text>
              </View>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  gap: 17,
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={backToSuggestions}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 5,
                  }}
                >
                  <Ionicons
                    name="arrow-undo-outline"
                    size={scale(14)}
                    color="rgba(255,255,255,0.48)"
                  />

                  <Text
                    style={{
                      color: "rgba(255,255,255,0.48)",
                      fontSize: scale(9),
                      fontWeight: "600",
                    }}
                  >
                    BACK
                  </Text>
                </TouchableOpacity>

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={closeDrawer}
                >
                  <MaterialCommunityIcons
                    name="arrow-right"
                    size={scale(25)}
                    color="#FFE3A3"
                  />
                </TouchableOpacity>
              </View>
            </Animated.View>

            {/* SHARED SEARCH INPUT */}

            <View
              style={{
                minHeight: scale(36),
                flexDirection: "row",
                alignItems: "center",
                borderBottomWidth: 1,
                borderBottomColor: focused
                  ? "rgba(232,185,90,0.55)"
                  : "rgba(232,185,90,0.22)",
                paddingBottom: scale(5),
              }}
            >
              <Ionicons
                name="search-outline"
                size={scale(15)}
                color="#FFE3A3"
              />

              <TextInput
                value={query}
                onChangeText={setQuery}
                placeholder="Search Itri"
                placeholderTextColor="rgba(255,255,255,0.32)"
                autoCorrect={false}
                autoCapitalize="none"
                returnKeyType="search"
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                style={{
                  flex: 1,
                  marginLeft: scale(9),
                  color: "#FFFFFF",
                  fontSize: scale(12),
                  fontWeight: "600",
                  paddingVertical: 0,
                }}
              />

              {query.length > 0 && (
                <TouchableOpacity
                  activeOpacity={0.8}
                  onPress={() => setQuery("")}
                  hitSlop={8}
                  style={{
                    marginLeft: scale(6),
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name="close-circle"
                    size={scale(16)}
                    color="rgba(255,255,255,0.48)"
                  />
                </TouchableOpacity>
              )}
            </View>
          </View>
        </View>
      </View>
    );
  };

  // =========================================================
  // MAIN DRAWER
  // =========================================================

  if (!visible) {
    return null;
  }

  return (
    <View
      style={{
        position: "absolute",
        inset: 0,
        zIndex: 9999,
      }}
    >
      {/* BACKDROP */}

      <TouchableOpacity
        activeOpacity={1}
        onPress={closeDrawer}
        style={{
          position: "absolute",
          inset: 0,
          backgroundColor: "rgba(0,0,0,0.68)",
        }}
      />

      {/* DRAWER */}

      <GestureDetector gesture={panGesture}>
        <Animated.View
          style={[
            animatedStyle,
            {
              position: "absolute",
              right: 0,
              top: insets.top,
              bottom: 10,
              width: drawerWidth,
              backgroundColor: "#090909",
              borderTopLeftRadius: 25,
              borderBottomLeftRadius: 25,
              // borderLeftWidth: 1,
              // borderLeftColor: "rgba(218,184,105,0.16)",
              overflow: "hidden",
            },
          ]}
        >
          <View className="flex-1 bg-[#090909]">

            {renderHeader()}

            {/* =================================================
                SUGGESTIONS VIEW
            ================================================= */}

            {searchMode === "suggestions" && (
              <View
                style={{
                  flex: 1,
                  paddingHorizontal: 12,
                  paddingTop: 5,
                }}
              >
                {query.trim().length === 0 ? (
                  <View style={{ flex: 1 }} />
                ) : (
                  <FlatList
                    ref={suggestionListRef}
                    style={{ flex: 1 }}
                    
                    data={suggestionData}
                    keyExtractor={(item, index) =>
                      `${item.resultType}-${item._id || index}`
                    }
                    renderItem={renderSuggestionResult}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    contentContainerStyle={{
                      paddingBottom: 12,
                      flexGrow: suggestionData.length === 0 ? 1 : 0,
                    }}
                    ListEmptyComponent={renderSuggestionEmpty}
                  />
                )}

                {/* FIXED MORE OPTION — ONLY WHEN RESULTS EXIST */}

                {query.trim().length > 0 &&
                  suggestionData.length > 0 &&
                  !searching && (
                    <View
                      style={{
                        alignItems: "center",
                        justifyContent: "center",
                        paddingTop: 10,
                        paddingBottom: Math.max(insets.bottom, 12),
                      }}
                    >
                      <TouchableOpacity
                        activeOpacity={0.7}
                        onPress={openDeepSearch}
                        hitSlop={{
                          top: 10,
                          bottom: 10,
                          left: 20,
                          right: 20,
                        }}
                        style={{
                          flexDirection: "row",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          paddingVertical: 8,
                          paddingHorizontal: 16,
                        }}
                      >
                        <Text
                          style={{
                            color: "#D8B86A",
                            fontSize: scale(10),
                            fontWeight: "700",
                            letterSpacing: 1.6,
                          }}
                        >
                          EXPLORE MORE
                        </Text>

                        <Ionicons
                          name="arrow-forward"
                          size={scale(13)}
                          color="#D8B86A"
                        />
                      </TouchableOpacity>
                    </View>
                  )}
              </View>
            )}

            {/* =================================================
                DEEP SEARCH VIEW
            ================================================= */}

            {searchMode === "deep" && (
              <View
                style={{
                  flex: 1,
                }}
              >


                {/* LOADING / RESULTS */}

                {loading ? (
                  <View
                    style={{
                      flex: 1,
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
                        marginTop: 14,
                        fontSize: scale(11),
                        fontWeight: "500",
                        color: "rgba(255,255,255,0.38)",
                      }}
                    >
                      Searching...
                    </Text>
                  </View>
                ) : results.length > 0 ? (
                  <FlatList
                    ref={deepListRef}
                    style={{ flex: 1 }}
                    columnWrapperStyle={
                      searchType === "people"
                        ? {
                            justifyContent: "space-between",
                            gap :scale(8)
                          }
                        : undefined
                    }
                    data={results}
                    renderItem={renderDeepResult}
                    numColumns={searchType === "people" ? 2 : 1}
                    keyExtractor={(item, index) =>
                      `${item?.resultType || searchType}-${item?._id || index}`
                    }
                    contentContainerStyle={{
                      paddingHorizontal: scale(20),
                      // paddingTop: 10,
                      // paddingBottom: 12,
                    }}
                    showsVerticalScrollIndicator={false}
                    keyboardShouldPersistTaps="handled"
                    onEndReached={loadMore}
                    onEndReachedThreshold={0.5}
                    ListFooterComponent={renderDeepFooter}
                    removeClippedSubviews={false}
                  />
                ) : (
                  <View style={{ flex: 1 }}>
                    {renderDeepEmpty()}
                  </View>
                )}

                {/* FIXED CATEGORY SELECTOR — REPLACES MORE */}

                {renderCategorySelector()}
              </View>
            )}

          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
