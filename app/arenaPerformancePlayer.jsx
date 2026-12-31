import React, {
  useMemo,
  useRef,
  useState,
  useEffect,
  useCallback,
} from "react";

import {
  View,
  FlatList,
  TouchableOpacity,
  useWindowDimensions,
  Platform,
  ActivityIndicator,
} from "react-native";

import {
  useLocalSearchParams,
  router,
} from "expo-router";

import {
  useSafeAreaInsets,
} from "react-native-safe-area-context";

import {
  Ionicons,
} from "@expo/vector-icons";

import { useGlobalContext } from "../context/GlobalProvider";

import PerformancePost from "../components/arenaPerformancePlayer/performancePost";

import {
  getGlobalSpotlightPerformances,
  getRegionalSpotlightPerformances,
  getLocalSpotlightPerformances,
  getFilteredGlobalSpotlights,
  getFilteredRegionalSpotlights,
  getFilteredLocalSpotlights,
} from "../apiCalls/arenas";


/* =====================================================
   CONFIGURATION
===================================================== */

const ARENA_CHUNK_SIZE = 10;
const JOURNAL_CHUNK_SIZE = 10;

const SOURCE_ORDER = {
  global: ["global", "regional", "local"],
  regional: ["regional", "local", "global"],
  local: ["local", "regional", "global"],
  discovery: ["local", "regional", "global"],
  arena: ["arena", "local", "regional", "global"],
  journal: ["journal", "local", "regional", "global"],
};


const createSourceState = () => ({
  nextPage: 1,
  hasMore: true,
  started: false,
  exhausted: false,
});


export default function ArenaPerformancePlayer() {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const { user, scale } = useGlobalContext();

  const flatListRef = useRef(null);


  /* =====================================================
     ROUTE PARAMS / PLAYBACK SESSION
  ===================================================== */

  const {
    playbackSession: playbackSessionParam,
    selectedPostId: legacySelectedPostId,
    type: legacyType,
    arena,
  } = useLocalSearchParams();


  const playbackSession = useMemo(() => {
    try {
      const raw = Array.isArray(playbackSessionParam)
        ? playbackSessionParam[0]
        : playbackSessionParam;

      return raw ? JSON.parse(raw) : null;
    } catch (error) {
      console.log("Playback session parse error:", error);
      return null;
    }
  }, [playbackSessionParam]);


  const type =
    playbackSession?.type ||
    (Array.isArray(legacyType)
      ? legacyType[0]
      : legacyType) ||
    "global";


  const selectedPostId = String(
    playbackSession?.selectedPostId ||
    (Array.isArray(legacySelectedPostId)
      ? legacySelectedPostId[0]
      : legacySelectedPostId) ||
    ""
  );


  const selectedPerformance = useMemo(() => {
    const performance = playbackSession?.selectedPerformance;

    if (!performance?._id) {
      return null;
    }

    const performanceId = performance._id.toString();

    if (
      selectedPostId &&
      performanceId !== selectedPostId
    ) {
      return null;
    }

    return performance;
  }, [playbackSession, selectedPostId]);


  const countryCode =
    playbackSession?.filters?.countryCode ||
    user?.country ||
    "US";


  const talentType =
    playbackSession?.filters?.talentType || null;


  const sourceOrder = useMemo(() => {
    return SOURCE_ORDER[type] || [];
  }, [type]);


  /* =====================================================
     ARENA DATA

     Arena is passed inside playbackSession.
     The legacy route parameter is retained as fallback.
  ===================================================== */

  const selectedArena = useMemo(() => {
    if (playbackSession?.selectedArena) {
      return playbackSession.selectedArena;
    }

    try {
      const raw = Array.isArray(arena)
        ? arena[0]
        : arena;

      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  }, [playbackSession, arena]);


  const initialArenaPerformances = useMemo(() => {
    const performances =
      playbackSession?.initialData?.performances;

    if (Array.isArray(performances)) {
      return performances;
    }

    // Fallback for an Arena session without initialData.
    return selectedPerformance
      ? [selectedPerformance]
      : [];
  }, [playbackSession, selectedPerformance]);


  /* =====================================================
     JOURNAL DATA

     Journal performances are already fetched by
     MyJourneyPage and passed through playbackSession.

     Selected performance is already first in the array.
  ===================================================== */

  const initialJournalPerformances = useMemo(() => {
    const performances =
      playbackSession?.initialData?.performances;

    if (Array.isArray(performances)) {
      return performances;
    }

    return selectedPerformance
      ? [selectedPerformance]
      : [];
  }, [playbackSession, selectedPerformance]);


  /* =====================================================
     SCREEN DIMENSIONS
  ===================================================== */

  const topPadding = Platform.OS === "ios"
    ? insets.top
    : 30;

  const bottomPadding = Platform.OS === "ios"
    ? insets.bottom
    : 30;

  const screenHeight = height - topPadding - bottomPadding;


  /* =====================================================
     FEED STATE
  ===================================================== */

  const [posts, setPosts] = useState([]);

  const [currentIndex, setCurrentIndex] = useState(0);

  const [initialLoading, setInitialLoading] = useState(
    type !== "arena"
  );

  const [loadingMore, setLoadingMore] = useState(false);

  const [feedExhausted, setFeedExhausted] = useState(false);


  /* =====================================================
     FEED MANAGER REFS

     One continuous feed.
     One shared deduplication set.
     Independent pagination per Spotlight source.
  ===================================================== */

  const postsRef = useRef([]);

  const seenIdsRef = useRef(new Set());

  const sourceStatesRef = useRef({});

  const sourceIndexRef = useRef(0);

  const loadingRef = useRef(false);

  const mountedRef = useRef(true);


  /* =====================================================
     ARENA PAGINATION REFS

     These consume the already-loaded arena.posts array.

     No API calls are made for Arena performances.
  ===================================================== */

  const arenaPostsRef = useRef([]);

  const arenaCursorRef = useRef(0);


  /* =====================================================
     JOURNAL PAGINATION REFS

     These consume the Journal performances supplied
     by the playback session.

     No Journal API calls are made inside the player.
  ===================================================== */

  const journalPostsRef = useRef([]);

  const journalCursorRef = useRef(0);


  /* =====================================================
     API FETCHER

     Discovery:
       Filtered endpoints when talentType exists.
       Unfiltered endpoints when talentType is null.

     Arena:
       Always uses filtered Spotlight endpoints.
       Arena itself is handled separately in memory.

     Journal:
       Always uses unfiltered Spotlight endpoints.
       Journal itself is handled separately in memory.
  ===================================================== */

  const fetchSpotlightPage = useCallback(
    async (source, page) => {
      let response;

      const isDiscovery = type === "discovery";
      const isArena = type === "arena";

      const isFiltered =
        isArena || Boolean(talentType);

      if (isDiscovery || isArena) {
        switch (source) {
          case "local":
            response = isFiltered
              ? await getFilteredLocalSpotlights(
                  countryCode,
                  talentType,
                  page
                )
              : await getLocalSpotlightPerformances(
                  page,
                  countryCode
                );
            break;

          case "regional":
            response = isFiltered
              ? await getFilteredRegionalSpotlights(
                  countryCode,
                  talentType,
                  page
                )
              : await getRegionalSpotlightPerformances(
                  page,
                  countryCode
                );
            break;

          case "global":
            response = isFiltered
              ? await getFilteredGlobalSpotlights(
                  countryCode,
                  talentType,
                  page
                )
              : await getGlobalSpotlightPerformances(
                  page
                );
            break;

          default:
            return null;
        }
      } else {
        switch (source) {
          case "global":
            response = await getGlobalSpotlightPerformances(
              page
            );
            break;

          case "regional":
            response = await getRegionalSpotlightPerformances(
              page,
              countryCode
            );
            break;

          case "local":
            response = await getLocalSpotlightPerformances(
              page,
              countryCode
            );
            break;

          default:
            return null;
        }
      }

      const data = response?.data ?? response;

      return {
        performances: Array.isArray(data?.performances)
          ? data.performances
          : [],

        page: data?.page ?? page,

        limit: data?.limit ?? null,

        totalPages: data?.totalPages ?? null,

        hasMore:
          typeof data?.hasMore === "boolean"
            ? data.hasMore
            : null,
      };
    },
    [type, talentType, countryCode]
  );


  /* =====================================================
     DEDUPLICATION

     The ONLY place where new performances enter
     the feed after initialization.

     Shared by:
       - Arena chunks
       - Journal chunks
       - Local Spotlights
       - Regional Spotlights
       - Global Spotlights
  ===================================================== */

  const appendUniquePerformances = useCallback(
    (performances) => {
      const newPerformances = [];

      for (const performance of performances) {
        const id = performance?._id?.toString();

        if (!id) continue;

        if (seenIdsRef.current.has(id)) {
          continue;
        }

        seenIdsRef.current.add(id);

        newPerformances.push(performance);
      }

      if (!newPerformances.length) {
        return [];
      }

      const updatedPosts = [
        ...postsRef.current,
        ...newPerformances,
      ];

      postsRef.current = updatedPosts;

      if (mountedRef.current) {
        setPosts(updatedPosts);
      }

      return newPerformances;
    },
    []
  );


  /* =====================================================
     FETCH NEXT PAGE / CHUNK FOR A SOURCE

     Arena:
       Reads the next chunk from arenaPostsRef.

     Journal:
       Reads the next chunk from journalPostsRef.

     Spotlight sources:
       Fetches the next API page.
  ===================================================== */

  const fetchNextSourcePage = useCallback(
    async (source) => {

      /* -------------------------------------------------
         ARENA SOURCE - IN MEMORY
      ------------------------------------------------- */

      if (source === "arena") {
        const allArenaPosts = arenaPostsRef.current;

        const start = arenaCursorRef.current;

        const end = Math.min(
          start + ARENA_CHUNK_SIZE,
          allArenaPosts.length
        );

        const chunk = allArenaPosts.slice(start, end);

        // Advance the cursor even if all items in this
        // chunk turn out to be duplicates.
        arenaCursorRef.current = end;

        const exhausted =
          arenaCursorRef.current >= allArenaPosts.length;

        const newPerformances =
          appendUniquePerformances(chunk);

        return {
          newPerformances,
          exhausted,
        };
      }


      /* -------------------------------------------------
         JOURNAL SOURCE - IN MEMORY
      ------------------------------------------------- */

      if (source === "journal") {
        const allJournalPosts = journalPostsRef.current;

        const start = journalCursorRef.current;

        const end = Math.min(
          start + JOURNAL_CHUNK_SIZE,
          allJournalPosts.length
        );

        const chunk = allJournalPosts.slice(start, end);

        // Advance the cursor even if all items in this
        // chunk turn out to be duplicates.
        journalCursorRef.current = end;

        const exhausted =
          journalCursorRef.current >= allJournalPosts.length;

        const newPerformances =
          appendUniquePerformances(chunk);

        return {
          newPerformances,
          exhausted,
        };
      }


      /* -------------------------------------------------
         SPOTLIGHT SOURCE - API PAGINATION
      ------------------------------------------------- */

      if (!sourceStatesRef.current[source]) {
        sourceStatesRef.current[source] = createSourceState();
      }

      const sourceState = sourceStatesRef.current[source];

      if (sourceState.exhausted) {
        return {
          newPerformances: [],
          exhausted: true,
        };
      }

      const requestedPage = sourceState.nextPage;

      const result = await fetchSpotlightPage(
        source,
        requestedPage
      );

      if (!result) {
        sourceState.exhausted = true;
        sourceState.hasMore = false;

        return {
          newPerformances: [],
          exhausted: true,
        };
      }

      sourceState.started = true;

      sourceState.nextPage = requestedPage + 1;

      const hasMore =
        result.hasMore !== null
          ? result.hasMore
          : result.limit !== null
            ? result.performances.length >= result.limit
            : false;

      sourceState.hasMore = hasMore;

      sourceState.exhausted = !hasMore;

      const newPerformances =
        appendUniquePerformances(result.performances);

      return {
        newPerformances,
        exhausted: sourceState.exhausted,
      };
    },
    [fetchSpotlightPage, appendUniquePerformances]
  );


  /* =====================================================
     INITIALIZE FEED

     Arena:
       1. Read the prepared initialData.performances.
       2. Display the first chunk.
       3. Register only IDs that enter the feed.
       4. Keep the remaining Arena performances in memory.

     Journal:
       1. Read the prepared initialData.performances.
       2. Display the first chunk.
       3. Register only IDs that enter the feed.
       4. Keep the remaining Journal performances in memory.

     Both then progress into their Spotlight sources.
  ===================================================== */

  useEffect(() => {
    let cancelled = false;

    mountedRef.current = true;

    const initializeFeed = async () => {
      setInitialLoading(true);

      loadingRef.current = true;

      // Reset feed manager.
      postsRef.current = [];

      seenIdsRef.current = new Set();

      sourceStatesRef.current = {};

      sourceIndexRef.current = 0;

      arenaPostsRef.current = [];

      arenaCursorRef.current = 0;

      journalPostsRef.current = [];

      journalCursorRef.current = 0;

      setPosts([]);

      setCurrentIndex(0);

      setFeedExhausted(false);


      try {

        /* -----------------------------------------------
           ARENA INITIALIZATION
        ----------------------------------------------- */

        if (type === "arena") {
          // The array is already prepared:
          // selected performance first, followed by
          // the remaining performances.
          arenaPostsRef.current = initialArenaPerformances;

          const firstChunk = initialArenaPerformances.slice(
            0,
            ARENA_CHUNK_SIZE
          );

          arenaCursorRef.current = firstChunk.length;

          // Register and display the first chunk.
          const initialPosts = [];

          for (const performance of firstChunk) {
            const id = performance?._id?.toString();

            if (!id || seenIdsRef.current.has(id)) {
              continue;
            }

            seenIdsRef.current.add(id);

            initialPosts.push(performance);
          }

          postsRef.current = initialPosts;

          setPosts(initialPosts);

          // Arena source remains active if more
          // in-memory performances are available.
          const arenaExhausted =
            arenaCursorRef.current >=
            initialArenaPerformances.length;

          sourceIndexRef.current = arenaExhausted
            ? 1
            : 0;

          /*
            If there are no Arena performances,
            start Local Spotlights immediately.
          */

          // if (
          //   initialArenaPerformances.length === 0 &&
          //   !cancelled
          // ) {
          //   const result = await fetchNextSourcePage("local");

          //   if (cancelled) return;

          //   if (result.exhausted) {
          //     sourceIndexRef.current = 2;
          //   }
          // }

          return;
        }


        /* -----------------------------------------------
           JOURNAL INITIALIZATION
        ----------------------------------------------- */

        if (type === "journal") {
          // Selected performance is already first,
          // followed by the other Journal performances.
          journalPostsRef.current = initialJournalPerformances;

          const firstChunk = initialJournalPerformances.slice(
            0,
            JOURNAL_CHUNK_SIZE
          );

          journalCursorRef.current = firstChunk.length;

          // Register and display only the first chunk.
          const initialPosts = [];

          for (const performance of firstChunk) {
            const id = performance?._id?.toString();

            if (!id || seenIdsRef.current.has(id)) {
              continue;
            }

            seenIdsRef.current.add(id);

            initialPosts.push(performance);
          }

          postsRef.current = initialPosts;

          setPosts(initialPosts);

          // Continue with Local Spotlights after all
          // Journal performances have been consumed.
          const journalExhausted =
            journalCursorRef.current >=
            initialJournalPerformances.length;

          sourceIndexRef.current = journalExhausted
            ? 1
            : 0;

          return;
        }


        /* -----------------------------------------------
           EXISTING NON-ARENA INITIALIZATION
        ----------------------------------------------- */

        if (selectedPerformance?._id) {
          const selectedId =
            selectedPerformance._id.toString();

          postsRef.current = [selectedPerformance];

          seenIdsRef.current.add(selectedId);

          setPosts([selectedPerformance]);
        }

        if (!sourceOrder.length) {
          return;
        }

        const initialSource = sourceOrder[0];

        const result = await fetchNextSourcePage(
          initialSource
        );

        if (cancelled) return;

        if (result.exhausted) {
          sourceIndexRef.current = 1;
        }

        setCurrentIndex(0);

      } catch (error) {
        console.log(
          "Performance player initial loading error:",
          error
        );
      } finally {
        loadingRef.current = false;

        if (!cancelled && mountedRef.current) {
          setInitialLoading(false);
        }
      }
    };

    initializeFeed();

    return () => {
      cancelled = true;
      mountedRef.current = false;
    };
  }, [
    type,
    selectedPerformance,
    initialArenaPerformances,
    initialJournalPerformances,
    sourceOrder,
    fetchNextSourcePage,
  ]);


  /* =====================================================
     LOAD MORE / SOURCE PROGRESSION

     Arena:
       Consume next in-memory chunk.

     Journal:
       Consume next in-memory chunk.

     Then:
       Local -> Regional -> Global.

     Duplicate-only pages/chunks are skipped until
     new performances are found or a source is exhausted.
  ===================================================== */

  const loadMoreSpotlights = useCallback(async () => {
    if (
      loadingRef.current ||
      initialLoading ||
      feedExhausted
    ) {
      return;
    }

    loadingRef.current = true;

    setLoadingMore(true);

    try {
      let foundNewPerformances = false;

      while (
        sourceIndexRef.current < sourceOrder.length &&
        !foundNewPerformances
      ) {
        const source =
          sourceOrder[sourceIndexRef.current];

        const result = await fetchNextSourcePage(source);

        if (result.exhausted) {
          sourceIndexRef.current += 1;
        }

        if (result.newPerformances.length > 0) {
          foundNewPerformances = true;
        }

        /*
          If a chunk/page contains only duplicates
          and the source still has more, continue
          consuming that same source.
        */
      }

      if (
        sourceIndexRef.current >= sourceOrder.length &&
        !foundNewPerformances
      ) {
        setFeedExhausted(true);
      }

    } catch (error) {
      console.log(
        "Performance player pagination error:",
        error
      );
    } finally {
      loadingRef.current = false;

      if (mountedRef.current) {
        setLoadingMore(false);
      }
    }
  }, [
    initialLoading,
    feedExhausted,
    sourceOrder,
    fetchNextSourcePage,
  ]);


  /* =====================================================
     VIEWABILITY
  ===================================================== */

  const onViewableItemsChanged = useRef(
    ({ viewableItems }) => {
      const visibleItem = viewableItems?.find(
        (item) => item.isViewable && item.index !== null
      );

      if (visibleItem?.index !== undefined) {
        setCurrentIndex(visibleItem.index);
      }
    }
  ).current;


  const viewabilityConfig = useRef({
    itemVisiblePercentThreshold: 80,
    minimumViewTime: 150,
  }).current;


  /* =====================================================
     VIDEO END
  ===================================================== */

  const handleVideoEnd = useCallback(
    (index) => {
      const nextIndex = index + 1;

      if (nextIndex < postsRef.current.length) {
        flatListRef.current?.scrollToIndex({
          index: nextIndex,
          animated: true,
        });

        return;
      }

      loadMoreSpotlights();
    },
    [loadMoreSpotlights]
  );


  /* =====================================================
     RENDER ITEM
  ===================================================== */

  const renderItem = useCallback(
    ({ item, index }) => (
      <PerformancePost
        item={item}
        index={index}
        currentIndex={currentIndex}
        width={width}
        height={screenHeight}
        selectedArena={selectedArena}
        user={user}
        onVideoEnd={() => handleVideoEnd(index)}
      />
    ),
    [
      currentIndex,
      width,
      screenHeight,
      selectedArena,
      user,
      handleVideoEnd,
    ]
  );


  /* =====================================================
     MAIN PLAYER
  ===================================================== */

  return (
    <View
      style={{
        width,
        height,
        backgroundColor: "#000",
        paddingTop: topPadding,
        paddingBottom: bottomPadding,
      }}
      className="justify-center items-center"
    >
      {initialLoading ? (
        <View
          style={{
            flex: 1,
            justifyContent: "center",
            alignItems: "center",
          }}
        >
          <ActivityIndicator
            size="large"
            color="#E8B95A"
          />
        </View>
      ) : (
        <FlatList
          ref={flatListRef}
          data={posts}
          pagingEnabled
          snapToInterval={screenHeight}
          decelerationRate="fast"
          disableIntervalMomentum
          showsVerticalScrollIndicator={false}
          keyExtractor={(item) => item._id.toString()}
          removeClippedSubviews={true}
          windowSize={2}
          initialNumToRender={1}
          maxToRenderPerBatch={2}
          getItemLayout={(_, index) => ({
            length: screenHeight,
            offset: screenHeight * index,
            index,
          })}
          onViewableItemsChanged={onViewableItemsChanged}
          viewabilityConfig={viewabilityConfig}
          renderItem={renderItem}
          onEndReached={loadMoreSpotlights}
          onEndReachedThreshold={0.7}
        />
      )}

      {loadingMore && !initialLoading && (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            bottom: bottomPadding + 12,
            alignSelf: "center",
          }}
        >
          <ActivityIndicator
            size="small"
            color="#E8B95A"
          />
        </View>
      )}

      <TouchableOpacity
        onPress={() => router.back()}
        style={{
          position: "absolute",
          top: insets.top + 5,
          left: 5,
          borderRadius: 999,
          backgroundColor: "rgba(0,0,0,0.75)",
          justifyContent: "center",
          alignItems: "center",
        }}
        className="p-2"
      >
        <Ionicons
          name="arrow-back"
          size={scale(18)}
          color="#fff"
        />
      </TouchableOpacity>
    </View>
  );
}