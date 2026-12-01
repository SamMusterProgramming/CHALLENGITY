
import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Modal,
  View,
  Text,
  TextInput,
  Pressable,
  FlatList,
  Image,
  ActivityIndicator,
  Keyboard,
  Platform,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import {
  createFeedContestantPost,
  deleteContestantFeed,
  feedContestantPost,
} from "../../../apiCalls/stages";
import FeedCard from "./feedCard";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

const scale = (value) =>
  Math.min(SCREEN_WIDTH / 390, 1.1) * value;

const GOLD = "#DDB34E";
const BACKGROUND = "#101010";
const MUTED = "#85817A";

const FeedModal = ({
  stage,
  setStage,
  selectedContestant,
  user,
  height,
  onClose,
}) => {
  const [feeds, setFeeds] = useState([]);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [enteringFeedId, setEnteringFeedId] = useState(null);

  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [content, setContent] = useState("");
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  const feedsRef = useRef([]);
  const pageRef = useRef(1);
  const hasMoreRef = useRef(false);
  const requestLockRef = useRef(null);
  const generationRef = useRef(0);
  const requestIdRef = useRef(0);
  const lastRequestedPageRef = useRef(0);

  const feedListRef = useRef(null);
  const sendingRef = useRef(false);
  const deletingRef = useRef(false);
  const pendingScrollToTopRef = useRef(false);

  const stageId = stage?._id;
  const postId = selectedContestant?._id;

  // --------------------------------
  // KEYBOARD
  // --------------------------------

  useEffect(() => {
    const showEvent =
      Platform.OS === "ios" ? "keyboardWillShow" : "keyboardDidShow";

    const hideEvent =
      Platform.OS === "ios" ? "keyboardWillHide" : "keyboardDidHide";

    const showSubscription = Keyboard.addListener(showEvent, (event) => {
      setKeyboardHeight(event.endCoordinates.height);
    });

    const hideSubscription = Keyboard.addListener(hideEvent, () => {
      setKeyboardHeight(0);
    });

    return () => {
      showSubscription.remove();
      hideSubscription.remove();
    };
  }, []);

  // --------------------------------
  // KEEP STATE AND REFS SYNCHRONIZED
  // --------------------------------

  const updateFeeds = useCallback((nextFeeds) => {
    feedsRef.current = nextFeeds;
    setFeeds(nextFeeds);
  }, []);

  const updatePage = useCallback((nextPage) => {
    pageRef.current = nextPage;
    setPage(nextPage);
  }, []);

  const updateHasMore = useCallback((value) => {
    hasMoreRef.current = value;
    setHasMore(value);
  }, []);

  // --------------------------------
  // REMOVE DUPLICATE FEEDS
  // --------------------------------

  const mergeUniqueFeeds = useCallback((existing, incoming) => {
    const result = [...existing];
    const seenIds = new Set(
      existing.map((feed) => String(feed?._id))
    );

    incoming.forEach((feed) => {
      const id = feed?._id;

      if (!id) return;

      const normalizedId = String(id);

      if (!seenIds.has(normalizedId)) {
        seenIds.add(normalizedId);
        result.push(feed);
      }
    });

    return result;
  }, []);

  // --------------------------------
  // LOAD FEEDS
  // --------------------------------

  const loadFeeds = useCallback(
    async (
      pageNumber = 1,
      {
        replace = pageNumber === 1,
        generation = generationRef.current,
      } = {}
    ) => {
      if (!stageId || !postId) return false;

      if (requestLockRef.current) return false;

      const requestId = ++requestIdRef.current;
      const requestToken = { requestId, generation };
      requestLockRef.current = requestToken;
      if (pageNumber === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      try {
        const response = await feedContestantPost(
          stageId,
          postId,
          pageNumber
        );

        if (generation !== generationRef.current) {
          return false;
        }

        if (!response?.success) {
          return false;
        }

        const incomingFeeds = Array.isArray(response.feeds)
          ? response.feeds
          : [];

        const nextFeeds = replace
          ? mergeUniqueFeeds([], incomingFeeds)
          : mergeUniqueFeeds(feedsRef.current, incomingFeeds);
        updateFeeds(nextFeeds);
        const nextHasMore = response.pagination?.hasMore ?? false;
        updateHasMore(nextHasMore);
        updatePage(pageNumber);

        return true;
      } catch (error) {
        console.log("Feed loading error:", error);
        return false;
      } finally {
        if (requestLockRef.current === requestToken) {
          requestLockRef.current = null;

          if (generation === generationRef.current) {
            setLoading(false);
            setLoadingMore(false);
          }
        }
      }
    },
    [
      stageId,
      postId,
      mergeUniqueFeeds,
      updateFeeds,
      updatePage,
      updateHasMore,
    ]
  );

  // --------------------------------
  // INITIAL LOAD / CONTESTANT CHANGE
  // --------------------------------

  useEffect(() => {
    const generation = ++generationRef.current;

    requestLockRef.current = null;
    lastRequestedPageRef.current = 0;

    feedsRef.current = [];
    pageRef.current = 1;
    hasMoreRef.current = false;

    setFeeds([]);
    setPage(1);
    setHasMore(false);
    setLoading(true);
    setLoadingMore(false);

    if (stageId && postId) {
      loadFeeds(1, {
        replace: true,
        generation,
      });
    } else {
      setLoading(false);
    }

    return () => {
      generationRef.current += 1;
      requestLockRef.current = null;
    };
  }, [stageId, postId, loadFeeds]);

  // --------------------------------
  // LOAD MORE
  // --------------------------------

  const handleLoadMore = useCallback(async () => {
    if (
      loading ||
      loadingMore ||
      requestLockRef.current ||
      !hasMoreRef.current
    ) {
      return;
    }

    const nextPage = pageRef.current + 1;

    if (lastRequestedPageRef.current === nextPage) {
      return;
    }

    lastRequestedPageRef.current = nextPage;

    const success = await loadFeeds(nextPage, {
      replace: false,
    });

    if (!success) {
      lastRequestedPageRef.current = 0;
    }
  }, [loading, loadingMore, loadFeeds]);

  // --------------------------------
  // REFRESH LOADED PAGES
  // --------------------------------

  const reloadLoadedFeeds = useCallback(async () => {
    if (!stageId || !postId || requestLockRef.current) {
      return false;
    }

    const generation = generationRef.current;
    const pagesToReload = Math.max(pageRef.current, 1);

    const requestToken = {
      requestId: ++requestIdRef.current,
      generation,
    };

    requestLockRef.current = requestToken;
    setLoadingMore(true);

    try {
      let refreshedFeeds = [];
      let lastPageLoaded = 0;
      let nextHasMore = false;

      for (let pageNumber = 1; pageNumber <= pagesToReload; pageNumber++) {
        const response = await feedContestantPost(
          stageId,
          postId,
          pageNumber
        );

        if (generation !== generationRef.current) {
          return false;
        }

        if (!response?.success) {
          return false;
        }

        const incomingFeeds = Array.isArray(response.feeds)
          ? response.feeds
          : [];

        refreshedFeeds = mergeUniqueFeeds(
          refreshedFeeds,
          incomingFeeds
        );

        lastPageLoaded = pageNumber;
        nextHasMore = response.pagination?.hasMore ?? false;

        if (!nextHasMore) {
          break;
        }
      }

      if (generation !== generationRef.current) {
        return false;
      }

      updateFeeds(refreshedFeeds);
      updatePage(lastPageLoaded || 1);
      updateHasMore(nextHasMore);

      lastRequestedPageRef.current = 0;

      return true;
    } catch (error) {
      console.log("Feed refresh error:", error);
      return false;
    } finally {
      if (requestLockRef.current === requestToken) {
        requestLockRef.current = null;

        if (generation === generationRef.current) {
          setLoadingMore(false);
        }
      }
    }
  }, [
    stageId,
    postId,
    mergeUniqueFeeds,
    updateFeeds,
    updatePage,
    updateHasMore,
  ]);

  // --------------------------------
  // SEND FEED
  // --------------------------------

  const handleSend = async () => {
    const trimmedContent = content.trim();
  
    if (
      !trimmedContent ||
      sendingRef.current ||
      !stageId ||
      !postId ||
      !user?._id
    ) {
      return;
    }
  
    sendingRef.current = true;
  
    // Remember existing feeds so we can identify the new one.
    const existingFeedIds = new Set(
      feedsRef.current.map((feed) => String(feed._id))
    );
  
    try {
      await createFeedContestantPost(
        stageId,
        postId,
        user._id,
        trimmedContent
      );
  
      pendingScrollToTopRef.current = true;
      setContent("");
      Keyboard.dismiss();
  
      const refreshed = await reloadLoadedFeeds();
  
      if (refreshed) {
        const newFeed = feedsRef.current.find(
          (feed) => !existingFeedIds.has(String(feed._id))
        );
  
        if (newFeed) {
          setEnteringFeedId(String(newFeed._id));
        }
      }

      setStage((prevStage) => ({
        ...prevStage,
        contestants: prevStage.contestants.map((contestant) =>
          String(contestant._id) === String(selectedContestant._id)
            ? {
                ...contestant,
                feedCount: (contestant.feedCount || 0) + 1,
              }
            : contestant
        ),
      }));
    } catch (error) {
      console.log("Feed creation error:", error);
    } finally {
      sendingRef.current = false;
    }
  };

  // --------------------------------
  // DELETE FEED
  // --------------------------------

  const handleDelete = async (feedId) => {
    if (deletingRef.current || !stageId || !postId || !user?._id) {
      return;
    }

    // deletingRef.current = true;
    const feedData = await deleteContestantFeed(
      stage._id,
      selectedContestant._id,
      feedId,
      user._id
    );

    await loadFeeds(page);

    setStage((prevStage) => ({
        ...prevStage,
        contestants: prevStage.contestants.map((contestant) =>
          String(contestant._id) === String(selectedContestant._id)
            ? {
                ...contestant,
                feedCount: (contestant.feedCount || 0) - 1,
              }
            : contestant
        ),
      }));
    setEnteringFeedId(null)
    setContent("");
  };

  // --------------------------------
  // CONTESTANT INFORMATION
  // --------------------------------

  const contestantUser = selectedContestant?.user || {};

  const contestantName =
    contestantUser.name ||
    contestantUser.username ||
    selectedContestant?.name ||
    "Contestant";

  const contestantAvatar =
    contestantUser.profileImage?.publicUrl;

  // --------------------------------
  // FEED ITEM
  // --------------------------------

  const renderFeed = ({ item }) => (
    <FeedCard
    item={item}
    user={user}
    onDelete={handleDelete}
    animateEntrance={ String(item._id) === enteringFeedId
    }
  />
  );

  return (
    <Modal
      visible={true}
      transparent={true}
      animationType="fade"
      statusBarTranslucent={true}
      presentationStyle="overFullScreen"
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.8)",
        }}
      >
        {/* BACKDROP */}

        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />

        {/* MODAL PANEL - STATIONARY */}

        <View
          style={{
            position: "absolute",
            bottom: 0,
            height: height,
            width: "100%",
            borderRadius: scale(10),
            backgroundColor: BACKGROUND,
            zIndex: 999,
            elevation: 20,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.55,
            shadowRadius: 20,
            overflow: "hidden",
          }}
        >
          <LinearGradient
            colors={[
              "rgba(221,179,78,0)",
              "rgba(221,179,78,0.85)",
              "rgba(221,179,78,0)",
            ]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={{
              height: 1,
              width: "100%",
            }}
          />

          {/* HEADER */}

          <View
            style={{
              paddingHorizontal: scale(18),
              paddingTop: scale(15),
              paddingBottom: scale(15),
              flexDirection: "row",
              alignItems: "center",
              borderBottomWidth: 1,
              borderBottomColor: "rgba(255,255,255,0.06)",
            }}
          >
            {contestantAvatar ? (
              <Image
                source={{ uri: contestantAvatar }}
                style={{
                  width: scale(43),
                  height: scale(43),
                  borderRadius: scale(22),
                  borderWidth: 1,
                  borderColor: "rgba(221,179,78,0.55)",
                }}
              />
            ) : (
              <View
                style={{
                  width: scale(43),
                  height: scale(43),
                  borderRadius: scale(22),
                  backgroundColor: "#302A20",
                  alignItems: "center",
                  justifyContent: "center",
                  borderWidth: 1,
                  borderColor: "rgba(221,179,78,0.4)",
                }}
              >
                <Ionicons
                  name="person"
                  size={scale(21)}
                  color={GOLD}
                />
              </View>
            )}

            <View
              style={{
                flex: 1,
                marginLeft: scale(11),
              }}
            >
              <Text
                style={{
                  color: "#F5F0E7",
                  fontSize: scale(14),
                  fontWeight: "900",
                }}
              >
                {contestantName}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: scale(4),
                }}
              >
                <View
                  style={{
                    width: scale(5),
                    height: scale(5),
                    borderRadius: 5,
                    backgroundColor: GOLD,
                    marginRight: scale(6),
                  }}
                />

                <Text
                  style={{
                    color: MUTED,
                    fontSize: scale(10),
                    letterSpacing: 1,
                    fontWeight: "700",
                  }}
                >
                  CONTESTANT FEED
                </Text>
              </View>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={{
                width: scale(35),
                height: scale(35),
                borderRadius: scale(18),
                backgroundColor: "#242220",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.07)",
              }}
            >
              <Ionicons
                name="close"
                size={scale(20)}
                color="#E7DFD2"
              />
            </Pressable>
          </View>

          {/* FEED TITLE */}

          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingHorizontal: scale(19),
              paddingTop: scale(16),
              paddingBottom: scale(11),
            }}
          >
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  color: "#F4EFE5",
                  fontSize: scale(16),
                  fontWeight: "900",
                  letterSpacing: 0.3,
                }}
              >
                The Stage
              </Text>

              <Text
                style={{
                  color: "#817B72",
                  fontSize: scale(10),
                  marginTop: scale(3),
                }}
              >
                Moments, progress & performances
              </Text>
            </View>

            <View
              style={{
                paddingHorizontal: scale(10),
                paddingVertical: scale(6),
                borderRadius: scale(20),
                backgroundColor: "rgba(221,179,78,0.09)",
                borderWidth: 1,
                borderColor: "rgba(221,179,78,0.19)",
              }}
            >
              <Text
                style={{
                  color: GOLD,
                  fontSize: scale(9),
                  fontWeight: "900",
                  letterSpacing: 0.7,
                }}
              >
                ITRI FEED
              </Text>
            </View>
          </View>

          {/* FEED LIST */}

          {loading ? (
            <View
              style={{
                flex: 1,
                justifyContent: "center",
                alignItems: "center",
              }}
            >
              <ActivityIndicator size="small" color={GOLD} />

              <Text
                style={{
                  color: MUTED,
                  fontSize: scale(11),
                  marginTop: scale(12),
                }}
              >
                Gathering the moments...
              </Text>
            </View>
          ) : (
            <FlatList
              style={{ flex: 1 }}
              data={feeds}
              ref={feedListRef}
              keyExtractor={(item) => String(item._id)}
              renderItem={renderFeed}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingTop: scale(5),
                // Extra space so the last card can scroll above the floating composer.
                paddingBottom: scale(115),
                flexGrow: 1,
              }}
              onContentSizeChange={() => {
                if (pendingScrollToTopRef.current) {
                  pendingScrollToTopRef.current = false;

                  feedListRef.current?.scrollToOffset({
                    offset: 0,
                    animated: true,
                  });
                }
              }}
              onEndReached={handleLoadMore}
              onEndReachedThreshold={0.35}
              onScrollBeginDrag={() => {
                lastRequestedPageRef.current = 0;
              }}
              onMomentumScrollBegin={() => {
                lastRequestedPageRef.current = 0;
              }}
              ListEmptyComponent={
                <View
                  style={{
                    flex: 1,
                    minHeight: scale(220),
                    justifyContent: "center",
                    alignItems: "center",
                    paddingHorizontal: scale(35),
                  }}
                >
                  <View
                    style={{
                      width: scale(65),
                      height: scale(65),
                      borderRadius: scale(33),
                      backgroundColor: "#252118",
                      alignItems: "center",
                      justifyContent: "center",
                      marginBottom: scale(15),
                    }}
                  >
                    <Ionicons
                      name="sparkles-outline"
                      size={scale(28)}
                      color={GOLD}
                    />
                  </View>

                  <Text
                    style={{
                      color: "#E9E1D3",
                      fontSize: scale(15),
                      fontWeight: "800",
                    }}
                  >
                    The spotlight is waiting
                  </Text>

                  <Text
                    style={{
                      color: MUTED,
                      fontSize: scale(11),
                      textAlign: "center",
                      lineHeight: scale(18),
                      marginTop: scale(7),
                    }}
                  >
                    Be the first to share a moment from this
                    contestant's talent journey.
                  </Text>
                </View>
              }
              ListFooterComponent={
                loadingMore ? (
                  <ActivityIndicator
                    color={GOLD}
                    style={{ paddingVertical: scale(16) }}
                  />
                ) : null
              }
            />
          )}

          {/* FLOATING COMPOSER */}

          <View
            style={{
              position: "absolute",
              left: 0,
              right: 0,
              bottom: keyboardHeight,
              paddingHorizontal: scale(15),
              paddingTop: scale(12),
              paddingBottom:
                Platform.OS === "ios" ? scale(15) : scale(11),
              backgroundColor: "#171615",
              borderTopWidth: 1,
              borderTopColor: "rgba(221,179,78,0.12)",
              shadowColor: "#000",
              shadowOffset: { width: 0, height: -5 },
              shadowOpacity: 0.25,
              shadowRadius: 10,
              elevation: 20,
              zIndex: 100,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "flex-end",
                backgroundColor: "#22201D",
                borderRadius: scale(16),
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.07)",
                paddingLeft: scale(14),
                paddingRight: scale(7),
                paddingVertical: scale(7),
              }}
            >
              <TextInput
                value={content}
                onChangeText={setContent}
                placeholder="Share a talent moment..."
                placeholderTextColor="#777168"
                multiline
                maxLength={2000}
                style={{
                  flex: 1,
                  color: "#F1EBDD",
                  fontSize: scale(12),
                  maxHeight: scale(85),
                  minHeight: scale(37),
                  paddingTop: scale(9),
                  paddingBottom: scale(7),
                }}
              />

              <Pressable
                onPress={handleSend}
                disabled={!content.trim() }
                style={{
                  width: scale(39),
                  height: scale(39),
                  borderRadius: scale(13),
                  overflow: "hidden",
                  opacity: content.trim() ? 1 : 0.4,
                }}
              >
                <LinearGradient
                  colors={["#E8C66F", "#D4A844", "#B98A32"]}
                  style={{
                    flex: 1,
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <Ionicons
                    name="arrow-up"
                    size={scale(20)}
                    color="#211A0D"
                  />
                </LinearGradient>
              </Pressable>
            </View>

            <Text
              style={{
                color: "#716B62",
                fontSize: scale(9),
                marginTop: scale(8),
                marginLeft: scale(5),
                letterSpacing: 0.3,
              }}
            >
              SHARE YOUR JOURNEY. CELEBRATE YOUR TALENT.
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
};

export default FeedModal;
