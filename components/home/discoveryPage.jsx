import React, {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  View,
  Dimensions,
  FlatList,
  Text,
  ActivityIndicator,
} from "react-native";

import { useGlobalContext } from "../../context/GlobalProvider";
import StageCard from "../discovery/cards/StageCard";
import ArenaCard from "../discovery/cards/ArenaCard";
import FeaturedCard from "../discovery/cards/FeaturedCard";
import Header from "../discovery/header";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import {
  getRegionTalentStages,
  getStageByNameAndRegion,
} from "../../apiCalls/stages";

import {
  getLocalArenas,
  getLocalSpotlightPerformances,
  getFilteredLocalSpotlights,
} from "../../apiCalls/arenas";

import { getUserTalent } from "../../apiCalls/talents";
import { router } from "expo-router";

export const homeState = {
  scrollY: 0,
};

const ARENA_PAGE_SIZE = 10;
const STAGE_PAGE_SIZE = 10;
const SPOTLIGHT_DISPLAY_SIZE = 15;

export default function DiscoveryPage({ onScroll }) {
  const {
    user,
    setUserTalents,
    hotStages,
    setHotStages,
    globalSelectedRegion,
    regionStages,
    setRegionStages,
    hotStageScrolledIndex,
    globalRefresh,
    setGlobalRefresh,
    spacing,
  } = useGlobalContext();

  const flatListRef = useRef(null);

  const { width, height } = Dimensions.get("window");
  const insets = useSafeAreaInsets();

  const CARD_WIDTH = width * 0.95;

  // ============================================================
  // STATE
  // ============================================================

  const [selectedTab, setSelectedTab] = useState("spotlights");
  const [selectedTalent, setSelectedTalent] = useState(null);

  const [arenas, setArenas] = useState([]);

  // Spotlight datasets.
  const [spotlights, setSpotlights] = useState([]);
  const [displaySpotlights, setDisplaySpotlights] = useState([]);

  const [loading, setLoading] = useState(false);
  const [loadingMore, setLoadingMore] = useState(false);

  // Stage client-side pagination.
  const [visibleStagesCount, setVisibleStagesCount] =
    useState(STAGE_PAGE_SIZE);

  // Arena cursor pagination.
  const [hasMoreArenas, setHasMoreArenas] = useState(false);

  // Spotlight pagination.
  const [hasMoreSpotlights, setHasMoreSpotlights] =
    useState(false);

  const [visibleSpotlightsCount, setVisibleSpotlightsCount] =
    useState(SPOTLIGHT_DISPLAY_SIZE);

  // Track loaded datasets.
  const [loadedStagesRegion, setLoadedStagesRegion] = useState(null);
  const [loadedArenasKey, setLoadedArenasKey] = useState(null);
  const [loadedSpotlightsKey, setLoadedSpotlightsKey] = useState(null);

  // ============================================================
  // REFS
  // ============================================================

  const nextCursorRef = useRef(null);
  const hasMoreRef = useRef(false);
  const loadingMoreRef = useRef(false);

  // Spotlight pagination refs.
  const spotlightPageRef = useRef(1);
  const spotlightHasMoreRef = useRef(false);
  const spotlightLoadingMoreRef = useRef(false);

  // Protect against outdated requests.
  const requestIdRef = useRef(0);

  // ============================================================
  // DATASET IDENTIFIERS
  // ============================================================

  const arenaDatasetKey = useMemo(() => {
    if (!globalSelectedRegion) return null;

    return `${globalSelectedRegion}:${selectedTalent || "all"}`;
  }, [globalSelectedRegion, selectedTalent]);

  const spotlightDatasetKey = useMemo(() => {
    if (!globalSelectedRegion) return null;

    return `${globalSelectedRegion}:${selectedTalent || "all"}`;
  }, [globalSelectedRegion, selectedTalent]);

  // ============================================================
  // STAGE FILTERING
  // ============================================================

  const filteredStages = useMemo(() => {
    if (!selectedTalent) {
      return regionStages;
    }

    return regionStages.filter(
      (stage) => stage.talentType === selectedTalent
    );
  }, [regionStages, selectedTalent]);

  // ============================================================
  // STAGE PAGINATION
  // ============================================================

  const loadMoreStages = useCallback(() => {
    setVisibleStagesCount((previous) =>
      Math.min(
        previous + STAGE_PAGE_SIZE,
        filteredStages.length
      )
    );
  }, [filteredStages.length]);

  const hasMoreStages =
    selectedTab === "stages" &&
    visibleStagesCount < filteredStages.length;

  useEffect(() => {
    setVisibleStagesCount(STAGE_PAGE_SIZE);

    flatListRef.current?.scrollToOffset({
      offset: 0,
      animated: false,
    });
  }, [globalSelectedRegion, selectedTalent]);

  // ============================================================
  // ARENA HELPERS
  // ============================================================

  const appendUniqueArenas = useCallback((incoming) => {
    setArenas((previous) => {
      const existingIds = new Set(
        previous.map((arena) => arena._id.toString())
      );

      const uniqueIncoming = [];

      incoming.forEach((arena) => {
        if (!arena?._id) return;

        const id = arena._id.toString();

        if (!existingIds.has(id)) {
          existingIds.add(id);
          uniqueIncoming.push(arena);
        }
      });

      return [...previous, ...uniqueIncoming];
    });
  }, []);

  // ============================================================
  // SPOTLIGHT HELPERS
  // ============================================================

  const getSpotlightResponse = (response) => {
    const data = response?.data ?? response;

    if (Array.isArray(data)) {
      return data;
    }

    return Array.isArray(data?.performances)
      ? data.performances
      : [];
  };

  const appendUniqueSpotlights = useCallback((incoming) => {
    setSpotlights((previous) => {
      const existingIds = new Set(
        previous.map((item) => item._id?.toString()).filter(Boolean)
      );

      const uniqueIncoming = incoming.filter((item) => {
        if (!item?._id) return false;

        const id = item._id.toString();

        if (existingIds.has(id)) return false;

        existingIds.add(id);
        return true;
      });

      return [...previous, ...uniqueIncoming];
    });

    setDisplaySpotlights((previous) => {
      const existingIds = new Set(
        previous.map((item) => item._id?.toString()).filter(Boolean)
      );

      const uniqueIncoming = incoming.filter((item) => {
        if (!item?._id) return false;

        const id = item._id.toString();

        if (existingIds.has(id)) return false;

        existingIds.add(id);
        return true;
      });

      return [...previous, ...uniqueIncoming];
    });
  }, []);

  // ============================================================
  // INITIAL SPOTLIGHT REQUEST
  // ============================================================

  const loadInitialSpotlights = useCallback(
    async (countryCode, requestId, datasetKey) => {
      // --------------------------------------------------------
      // ALL TALENTS: PAGINATED API REQUEST
      // --------------------------------------------------------

      if (!selectedTalent) {
        const response = await getLocalSpotlightPerformances(
          1,
          countryCode
        );

        if (requestId !== requestIdRef.current) return;

        const performances = getSpotlightResponse(response);

        setSpotlights(performances);
        setDisplaySpotlights(performances);

        spotlightPageRef.current = 1;

        // A non-empty page means we can try the next page.
        // An empty response ends pagination.
        spotlightHasMoreRef.current = performances.length > 0;

        setHasMoreSpotlights(
          spotlightHasMoreRef.current
        );
      }

      // --------------------------------------------------------
      // SELECTED TALENT: FETCH ALL MATCHING RESULTS ONCE
      // --------------------------------------------------------

      else {
        const response = await getFilteredLocalSpotlights(
          countryCode,
          selectedTalent
        );

        if (requestId !== requestIdRef.current) return;

        const performances = getSpotlightResponse(response);

        setSpotlights(performances);

        const initialDisplay = performances.slice(
          0,
          SPOTLIGHT_DISPLAY_SIZE
        );

        setDisplaySpotlights(initialDisplay);

        setVisibleSpotlightsCount(
          initialDisplay.length
        );

        spotlightPageRef.current = 1;
        spotlightHasMoreRef.current = false;

        setHasMoreSpotlights(
          initialDisplay.length < performances.length
        );
      }

      setLoadedSpotlightsKey(datasetKey);
    },
    [selectedTalent]
  );

  // ============================================================
  // LOAD MORE SPOTLIGHTS
  // ============================================================

  const loadMoreSpotlights = useCallback(async () => {
    if (
      selectedTab !== "spotlights" ||
      !globalSelectedRegion ||
      loading ||
      spotlightLoadingMoreRef.current
    ) {
      return;
    }

    // ----------------------------------------------------------
    // SELECTED TALENT: REVEAL NEXT 15 LOCALLY
    // ----------------------------------------------------------

    if (selectedTalent) {
      if (displaySpotlights.length >= spotlights.length) {
        return;
      }

      const nextCount = Math.min(
        displaySpotlights.length + SPOTLIGHT_DISPLAY_SIZE,
        spotlights.length
      );

      setDisplaySpotlights(
        spotlights.slice(0, nextCount)
      );

      setVisibleSpotlightsCount(nextCount);

      setHasMoreSpotlights(
        nextCount < spotlights.length
      );

      return;
    }

    // ----------------------------------------------------------
    // ALL TALENTS: FETCH NEXT API PAGE
    // ----------------------------------------------------------

    if (!spotlightHasMoreRef.current) return;

    spotlightLoadingMoreRef.current = true;
    setLoadingMore(true);

    const requestId = requestIdRef.current;
    const countryCode = globalSelectedRegion;
    const datasetKey = spotlightDatasetKey;
    const nextPage = spotlightPageRef.current + 1;

    try {
      const response = await getLocalSpotlightPerformances(
        nextPage,
        countryCode
      );

      if (
        requestId !== requestIdRef.current ||
        countryCode !== globalSelectedRegion ||
        datasetKey !== spotlightDatasetKey
      ) {
        return;
      }

      const performances = getSpotlightResponse(response);

      if (performances.length > 0) {
        appendUniqueSpotlights(performances);

        spotlightPageRef.current = nextPage;

        spotlightHasMoreRef.current = true;
        setHasMoreSpotlights(true);
      } else {
        spotlightHasMoreRef.current = false;
        setHasMoreSpotlights(false);
      }
    } catch (error) {
      console.error(
        "Error loading more spotlights:",
        error
      );
    } finally {
      if (requestId === requestIdRef.current) {
        spotlightLoadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [
    selectedTab,
    selectedTalent,
    globalSelectedRegion,
    loading,
    spotlightDatasetKey,
    displaySpotlights,
    spotlights,
    appendUniqueSpotlights,
  ]);

  // ============================================================
  // INITIAL ARENA REQUEST
  // ============================================================

  const loadInitialArenas = useCallback(
    async (region, requestId, datasetKey) => {
      const result = await getLocalArenas(region, {
        userId: user?._id,
        limit: ARENA_PAGE_SIZE,
        talentType: selectedTalent,
      });

      if (requestId !== requestIdRef.current) return;

      setArenas(result.arenas);

      nextCursorRef.current = result.nextCursor;
      hasMoreRef.current = result.hasMore;

      setHasMoreArenas(result.hasMore);

      setLoadedArenasKey(datasetKey);
    },
    [user?._id, selectedTalent]
  );

  // ============================================================
  // LOAD MORE ARENAS
  // ============================================================

  const loadMoreArenas = useCallback(async () => {
    if (
      selectedTab !== "arenas" ||
      !globalSelectedRegion ||
      !hasMoreRef.current ||
      !nextCursorRef.current ||
      loadingMoreRef.current ||
      loading
    ) {
      return;
    }

    loadingMoreRef.current = true;
    setLoadingMore(true);

    const requestId = requestIdRef.current;

    const region = globalSelectedRegion;
    const talent = selectedTalent;
    const datasetKey = `${region}:${talent || "all"}`;
    const cursor = nextCursorRef.current;

    try {
      const result = await getLocalArenas(region, {
        userId: user?._id,
        cursor,
        limit: ARENA_PAGE_SIZE,
        talentType: talent,
      });

      if (
        requestId !== requestIdRef.current ||
        region !== globalSelectedRegion ||
        datasetKey !== `${globalSelectedRegion}:${selectedTalent || "all"}`
      ) {
        return;
      }

      appendUniqueArenas(result.arenas);

      nextCursorRef.current = result.nextCursor;
      hasMoreRef.current = result.hasMore;

      setHasMoreArenas(result.hasMore);
    } catch (error) {
      console.error(
        "Error loading more arenas:",
        error
      );
    } finally {
      if (requestId === requestIdRef.current) {
        loadingMoreRef.current = false;
        setLoadingMore(false);
      }
    }
  }, [
    selectedTab,
    globalSelectedRegion,
    selectedTalent,
    user?._id,
    loading,
    appendUniqueArenas,
  ]);

  // ============================================================
  // LOAD SELECTED DATASET
  // ============================================================

  useEffect(() => {
    if (!globalSelectedRegion) return;

    const shouldLoadStages =
      selectedTab === "stages" &&
      loadedStagesRegion !== globalSelectedRegion;

    const shouldLoadArenas =
      selectedTab === "arenas" &&
      loadedArenasKey !== arenaDatasetKey;

    const shouldLoadSpotlights =
      selectedTab === "spotlights" &&
      loadedSpotlightsKey !== spotlightDatasetKey;

    const shouldRefresh = globalRefresh;

    if (
      !shouldLoadStages &&
      !shouldLoadArenas &&
      !shouldLoadSpotlights &&
      !shouldRefresh
    ) {
      return;
    }

    const requestId = ++requestIdRef.current;

    let cancelled = false;

    const loadData = async () => {
      setLoading(true);

      // --------------------------------------------------------
      // RESET ARENA PAGINATION
      // --------------------------------------------------------

      if (
        selectedTab === "arenas" &&
        (shouldLoadArenas || shouldRefresh)
      ) {
        nextCursorRef.current = null;
        hasMoreRef.current = false;
        loadingMoreRef.current = false;

        setHasMoreArenas(false);
        setLoadingMore(false);
        setArenas([]);

        setLoadedArenasKey(null);

        flatListRef.current?.scrollToOffset({
          offset: 0,
          animated: false,
        });
      }

      // --------------------------------------------------------
      // RESET SPOTLIGHT PAGINATION
      // --------------------------------------------------------

      if (
        selectedTab === "spotlights" &&
        (shouldLoadSpotlights || shouldRefresh)
      ) {
        spotlightPageRef.current = 1;
        spotlightHasMoreRef.current = false;
        spotlightLoadingMoreRef.current = false;

        setSpotlights([]);
        setDisplaySpotlights([]);
        setVisibleSpotlightsCount(
          SPOTLIGHT_DISPLAY_SIZE
        );

        setHasMoreSpotlights(false);
        setLoadingMore(false);

        setLoadedSpotlightsKey(null);

        flatListRef.current?.scrollToOffset({
          offset: 0,
          animated: false,
        });
      }

      try {
        // ------------------------------------------------------
        // STAGES
        // ------------------------------------------------------

        if (selectedTab === "stages") {
          if (shouldLoadStages || shouldRefresh) {
            await getRegionTalentStages(
              globalSelectedRegion,
              setRegionStages
            );

            if (
              cancelled ||
              requestId !== requestIdRef.current
            ) {
              return;
            }

            setLoadedStagesRegion(globalSelectedRegion);
          }
        }

        // ------------------------------------------------------
        // ARENAS
        // ------------------------------------------------------

        else if (selectedTab === "arenas") {
          if (shouldLoadArenas || shouldRefresh) {
            await loadInitialArenas(
              globalSelectedRegion,
              requestId,
              arenaDatasetKey
            );

            if (
              cancelled ||
              requestId !== requestIdRef.current
            ) {
              return;
            }
          }
        }

        // ------------------------------------------------------
        // SPOTLIGHTS
        // ------------------------------------------------------

        else if (selectedTab === "spotlights") {
          if (shouldLoadSpotlights || shouldRefresh) {
            await loadInitialSpotlights(
              globalSelectedRegion,
              requestId,
              spotlightDatasetKey
            );

            if (
              cancelled ||
              requestId !== requestIdRef.current
            ) {
              return;
            }
          }
        }

        // ------------------------------------------------------
        // REFRESH ADDITIONAL GLOBAL DATA
        // ------------------------------------------------------

        if (globalRefresh) {
          await Promise.all([
            getUserTalent(user._id, setUserTalents),
          ]);

          if (
            cancelled ||
            requestId !== requestIdRef.current
          ) {
            return;
          }

          const updatedStage =
            hotStages[hotStageScrolledIndex];

          if (updatedStage) {
            const stage = await getStageByNameAndRegion({
              name: updatedStage.name,
              region: updatedStage.region,
            });

            if (
              stage &&
              !cancelled &&
              requestId === requestIdRef.current
            ) {
              setHotStages((previous) =>
                previous.map((item) =>
                  item._id === stage._id
                    ? { ...item, ...stage }
                    : item
                )
              );
            }
          }
        }
      } catch (error) {
        console.error(
          "Error loading discovery data:",
          error
        );
      } finally {
        if (
          !cancelled &&
          requestId === requestIdRef.current
        ) {
          setLoading(false);

          if (globalRefresh) {
            setGlobalRefresh(false);
          }
        }
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [
    globalSelectedRegion,
    selectedTab,
    selectedTalent,
    globalRefresh,
    loadedStagesRegion,
    loadedArenasKey,
    loadedSpotlightsKey,
    arenaDatasetKey,
    spotlightDatasetKey,
    loadInitialArenas,
    loadInitialSpotlights,
    setRegionStages,
    setUserTalents,
    user,
    hotStages,
    hotStageScrolledIndex,
    setHotStages,
    setGlobalRefresh,
  ]);

  // ============================================================
  // CURRENT DATASET
  // ============================================================

  const currentData =
    selectedTab === "stages"
      ? filteredStages.slice(0, visibleStagesCount)
      : selectedTab === "arenas"
        ? arenas
        : selectedTab === "spotlights"
          ? displaySpotlights
          : [];

  const isEmpty =
    !loading && currentData.length === 0;


    const openPerformance = useCallback(
      (performance) => {
        if (!performance?._id || !globalSelectedRegion) return;
    
        const playbackSession = {
          type: "discovery",
          selectedPostId: performance._id.toString(),
          selectedPerformance: performance,
    
          filters: {
            countryCode: globalSelectedRegion,
            talentType: selectedTalent || null,
          },
    
          initialData: {
            performances: [],
            page: 1,
            hasMore: null,
          },
    
          source: {
            current: "local",
          },
        };
    
        router.push({
          pathname: "/arenaPerformancePlayer",
          params: {
            playbackSession: JSON.stringify(playbackSession),
          },
        });
      },
      [globalSelectedRegion, selectedTalent]
    );

  // ============================================================
  // RENDER ITEM
  // ============================================================

  const renderItem = ({ item }) => {
    return (
      <View
        style={{
          width: "100%",
          alignItems: "center",
        }}
      >
        {selectedTab === "stages" ? (
          <StageCard
            entry={item}
            width={CARD_WIDTH}
          />
        ) : selectedTab === "arenas" ? (
          <ArenaCard
            entry={item}
            width={CARD_WIDTH}
          />
        ) : (
          <FeaturedCard
            entry={item}
            width={CARD_WIDTH}
            height={width / 1.5}
            setSelectedPost={openPerformance}
          />
        )}
      </View>
    );
  };

  // ============================================================
  // LIST FOOTER
  // ============================================================

  const renderFooter = () => {
    if (
      (selectedTab === "arenas" ||
        selectedTab === "spotlights") &&
      loadingMore
    ) {
      return (
        <View
          style={{
            paddingVertical: spacing(20),
            alignItems: "center",
          }}
        >
          <ActivityIndicator
            size="small"
            color="#E8B95A"
          />
        </View>
      );
    }

    return null;
  };

  // ============================================================
  // LOAD MORE HANDLER
  // ============================================================

  const handleEndReached = () => {
    if (loading) return;

    if (selectedTab === "stages") {
      if (hasMoreStages) {
        loadMoreStages();
      }

      return;
    }

    if (selectedTab === "arenas") {
      loadMoreArenas();
      return;
    }

    if (selectedTab === "spotlights") {
      if (selectedTalent) {
        if (displaySpotlights.length < spotlights.length) {
          loadMoreSpotlights();
        }
      } else if (spotlightHasMoreRef.current) {
        loadMoreSpotlights();
      }
    }
  };

  // ============================================================
  // EMPTY STATE LABEL
  // ============================================================

  const emptyMessage =
    selectedTab === "stages"
      ? "No Stage Found"
      : selectedTab === "arenas"
        ? "No Arena Found"
        : "No Spotlights Found";

  

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <View
      style={{
        flex: 1,
        paddingTop: insets.top,
      }}
      className="w-full items-center bg-black"
    >
      {/* HEADER */}

      <View
        style={{
          marginTop: spacing(16),
        }}
        className="justify-center w-[95%] items-center"
      >
        <Header
          selectedTab={selectedTab}
          setSelectedTab={setSelectedTab}
          selectedTalent={selectedTalent}
          setSelectedTalent={setSelectedTalent}
        />
      </View>

      {/* CONTENT */}

      <View className="flex-1 w-full items-center">
        {loading ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <ActivityIndicator
              size="small"
              color="#E8B95A"
            />

            <Text
              style={{
                marginTop: 12,
                color: "rgba(255,255,255,0.65)",
                fontSize: width / 34,
              }}
            >
              Loading {selectedTab}...
            </Text>
          </View>
        ) : isEmpty ? (
          <View
            style={{
              flex: 1,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "rgba(255,255,255,0.65)",
                fontSize: width / 30,
              }}
            >
              {emptyMessage}
            </Text>
          </View>
        ) : (
          <FlatList
            key={selectedTab}
            ref={flatListRef}
            data={currentData}
            renderItem={renderItem}
            keyExtractor={(item, index) =>
              item?._id?.toString() || index.toString()
            }
            showsVerticalScrollIndicator={false}
            scrollEventThrottle={16}
            onScroll={onScroll}
            onEndReached={handleEndReached}
            onEndReachedThreshold={0.5}
            ListFooterComponent={renderFooter}
            ItemSeparatorComponent={() => (
              <View
                style={{
                  paddingVertical: spacing(6),
                  width: "90%",
                }}
              />
            )}
            contentContainerStyle={{
              paddingBottom: height * 0.075,
            }}
            initialNumToRender={4}
            maxToRenderPerBatch={4}
            windowSize={7}
            removeClippedSubviews={true}
          />
        )}
      </View>
    </View>
  );
}