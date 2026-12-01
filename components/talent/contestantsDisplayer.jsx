
import { LinearGradient } from "expo-linear-gradient";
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
  Animated,
  Image,
  PanResponder,
  useWindowDimensions,
  Pressable,
} from "react-native";

import {
  ChevronDown,
  ChevronUp,
} from "lucide-react-native";

import { getInition } from "../../helper";
import { useGlobalContext } from "../../context/GlobalProvider";

// ------------------------------------
// CONFIG
// ------------------------------------

const CARD_GAP = 14;
const HORIZONTAL_PADDING = 10;
const CARD_HEIGHT = 172;

const HANDLE_HEIGHT = 42;
const AUTO_HIDE_DELAY = 45000;

const COLORS = {
  white: "#F5F6F8",
  muted: "#C1CAD5",
  gold: "#E7CB83",
};

// ------------------------------------
// COMPONENT
// ------------------------------------

export default function ContestantsDisplayer({
  contestants = [],
  selectedContestant,
  setSelectedContestant,
  show,
}) {
  const { width, height } = useWindowDimensions();
  const { scale } = useGlobalContext();

  const availableWidth = width - HORIZONTAL_PADDING * 2;

  const CARD_WIDTH =
    (availableWidth - CARD_GAP * 2) / 3;

  const ITEM_SIZE = CARD_WIDTH + CARD_GAP;

  const CAROUSEL_HEIGHT = CARD_HEIGHT + 24;
  const SCALED_HANDLE_HEIGHT = scale(HANDLE_HEIGHT);

  // Total distance required to move the entire panel above screen.
  const OFFSCREEN_DISTANCE =
    CAROUSEL_HEIGHT + SCALED_HANDLE_HEIGHT + 50;

  // ------------------------------------
  // STATE
  // ------------------------------------

  const [isExpanded, setIsExpanded] = useState(false);

  const isExpandedRef = useRef(false);
  const previousShow = useRef(show);

  // ------------------------------------
  // ANIMATED VALUES
  // ------------------------------------

  // Start collapsed. If show is false, start completely off-screen.
  const translateY = useRef(
    new Animated.Value(
      show ? -CAROUSEL_HEIGHT : -OFFSCREEN_DISTANCE
    )
  ).current;

  const cardsOpacity = useRef(new Animated.Value(0)).current;

  const hideTimer = useRef(null);

  // ------------------------------------
  // TIMER
  // ------------------------------------

  const clearHideTimer = useCallback(() => {
    if (hideTimer.current) {
      clearTimeout(hideTimer.current);
      hideTimer.current = null;
    }
  }, []);

  // ------------------------------------
  // ANIMATION HELPERS
  // ------------------------------------

  const stopAnimations = useCallback(() => {
    translateY.stopAnimation();
    cardsOpacity.stopAnimation();
  }, [translateY, cardsOpacity]);

  // Expand or collapse the contestant cards.
  const animateCarousel = useCallback(
    (expanded) => {
      stopAnimations();

      Animated.parallel([
        Animated.spring(translateY, {
          toValue: expanded ? 0 : -CAROUSEL_HEIGHT,
          damping: 24,
          stiffness: 125,
          mass: 0.85,
          overshootClamping: true,
          useNativeDriver: true,
        }),

        Animated.timing(cardsOpacity, {
          toValue: expanded ? 1 : 0,
          duration: expanded ? 260 : 190,
          useNativeDriver: true,
        }),
      ]).start();
    },
    [
      stopAnimations,
      translateY,
      cardsOpacity,
      CAROUSEL_HEIGHT,
    ]
  );

  // ------------------------------------
  // COLLAPSE
  // ------------------------------------

  const hideCarousel = useCallback(() => {
    clearHideTimer();

    if (!isExpandedRef.current) return;

    isExpandedRef.current = false;
    setIsExpanded(false);

    animateCarousel(false);
  }, [clearHideTimer, animateCarousel]);

  // ------------------------------------
  // EXPAND
  // ------------------------------------

  const showCarousel = useCallback(() => {
    if (!show) return;

    clearHideTimer();

    if (!isExpandedRef.current) {
      isExpandedRef.current = true;
      setIsExpanded(true);

      animateCarousel(true);
    }

    hideTimer.current = setTimeout(() => {
      hideCarousel();
    }, AUTO_HIDE_DELAY);
  }, [
    show,
    clearHideTimer,
    animateCarousel,
    hideCarousel,
  ]);

  // ------------------------------------
  // AUTO COLLAPSE
  // ------------------------------------

  const startHideTimer = useCallback(() => {
    clearHideTimer();

    hideTimer.current = setTimeout(() => {
      hideCarousel();
    }, AUTO_HIDE_DELAY);
  }, [clearHideTimer, hideCarousel]);

  // ------------------------------------
  // HANDLE TOGGLE
  // ------------------------------------

  const toggleCarousel = useCallback(() => {
    if (isExpandedRef.current) {
      hideCarousel();
    } else {
      showCarousel();
    }
  }, [hideCarousel, showCarousel]);

  // ------------------------------------
  // EXTERNAL SHOW / HIDE
  // ------------------------------------

  useEffect(() => {
    // Do not animate on initial mount.
    if (previousShow.current === show) return;

    previousShow.current = show;

    clearHideTimer();
    stopAnimations();

    // Always collapse before hiding or restoring.
    isExpandedRef.current = false;
    setIsExpanded(false);

    cardsOpacity.setValue(0);

    if (!show) {
      // STEP 1: Collapse the cards and leave the handle.
      Animated.spring(translateY, {
        toValue: -CAROUSEL_HEIGHT,
        damping: 24,
        stiffness: 125,
        mass: 0.85,
        overshootClamping: true,
        useNativeDriver: true,
      }).start(({ finished }) => {
        if (!finished) return;

        // STEP 2: Move the entire component above the screen.
        Animated.timing(translateY, {
          toValue: -OFFSCREEN_DISTANCE,
          duration: 300,
          useNativeDriver: true,
        }).start();
      });

      return;
    }

    // show === true
    // Bring the handle back, keeping the cards collapsed.
    Animated.spring(translateY, {
      toValue: -CAROUSEL_HEIGHT,
      damping: 24,
      stiffness: 125,
      mass: 0.85,
      overshootClamping: true,
      useNativeDriver: true,
    }).start();
  }, [
    show,
    CAROUSEL_HEIGHT,
    OFFSCREEN_DISTANCE,
    translateY,
    cardsOpacity,
    clearHideTimer,
    stopAnimations,
  ]);

  // ------------------------------------
  // CLEANUP
  // ------------------------------------

  useEffect(() => {
    return () => {
      clearHideTimer();
      stopAnimations();
    };
  }, [clearHideTimer, stopAnimations]);

  // ------------------------------------
  // SWIPE GESTURE
  // ------------------------------------

  const panResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => true,

        onMoveShouldSetPanResponder: (_, gesture) =>
          Math.abs(gesture.dy) > Math.abs(gesture.dx),

        onPanResponderTerminationRequest: () => false,

        onPanResponderRelease: (_, gesture) => {
          const { dy, vy } = gesture;

          // Swipe UP: collapse the carousel.
          if (dy < -18 || vy < -0.45) {
            hideCarousel();
            return;
          }

          // Swipe DOWN: expand the carousel.
          if (dy > 18 || vy > 0.45) {
            showCarousel();
            return;
          }

          // Tap: toggle.
          toggleCarousel();
        },
      }),
    [hideCarousel, showCarousel, toggleCarousel]
  );

  // ------------------------------------
  // CONTESTANT CARD
  // ------------------------------------

  const renderItem = ({ item }) => {
    const isSelected =
      item._id === selectedContestant?._id;

    const isFirstPlace = item.rank === 1;

    return (
      <View
        style={{
          width: ITEM_SIZE,
          height: CARD_HEIGHT,
          paddingRight: CARD_GAP,
        }}
      >
        <Pressable
          onPress={() => {
            setSelectedContestant(item);

            // Collapse after selecting a contestant.
            setTimeout(() => {
              hideCarousel();
            }, 2500);
          }}
          className="flex-1 items-center"
          style={{
            borderRadius: 8,
            overflow: "hidden",
            elevation: isSelected ? 6 : 2,
          }}
        >
          {/* PROFILE AREA */}
          <View
            className="w-full items-center justify-between"
            style={{
              height: scale(106),
              backgroundColor: isSelected
                ? "rgba(10,20,32,0.22)"
                : "rgba(5,12,21,0.22)",
            }}
          >
            {/* NAME */}
            <View className="w-full items-center justify-center px-2">
              <Text
                numberOfLines={1}
                ellipsizeMode="tail"
                style={{
                  color: COLORS.white,
                  fontSize: 10,
                  fontWeight: "600",
                  letterSpacing: 0.45,
                  textAlign: "center",
                }}
              >
                {item?.user?.name || "Contestant"}
              </Text>
            </View>

            {/* AVATAR */}
            <View
              className="rounded-3xl overflow-hidden items-center justify-center"
              style={{
                width: "75%",
                height: scale(80),
              }}
            >
              {item?.user?.profileImage?.publicUrl ? (
                <Image
                  source={{
                    uri: item.user.profileImage.publicUrl,
                  }}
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
                    fontSize: 21,
                    fontWeight: "800",
                  }}
                >
                  {getInition(
                    item?.user?.name || item?.name || "?"
                  )}
                </Text>
              )}
            </View>
          </View>

          {/* RANK AND VOTES */}
          <View className="flex-row flex-1 w-[70%] self-center justify-between items-center">
            <View className="rounded-lg">
              <Text
                style={{
                  color: isFirstPlace ? "#F1DEB1" : COLORS.white,
                  fontSize: scale(8),
                  fontWeight: "900",
                  textShadowColor: "#000",
                  textShadowRadius: 5,
                }}
              >
                # {item.rank || "-"}
              </Text>
            </View>

            <View className="flex-row items-center justify-center self-center">
              <Text
                style={{
                  color: COLORS.muted,
                  fontSize: scale(8),
                  fontWeight: "600",
                  letterSpacing: 0.7,
                  textShadowColor: "#000",
                  textShadowRadius: 4,
                }}
              >
                VOTES
              </Text>

              <Text
                style={{
                  color: COLORS.white,
                  fontSize: scale(8.5),
                  fontWeight: "700",
                  marginLeft: 6,
                  textShadowColor: "#000",
                  textShadowRadius: 5,
                }}
              >
                {(item?.votes || 0).toLocaleString()}
              </Text>
            </View>
          </View>

          {/* SELECTED INDICATOR */}
          {isSelected && (
            <View
              className="absolute bottom-0 rounded-full"
              style={{
                width: scale(32),
                height: 2,
                backgroundColor: "#C0C0C0",
              }}
            />
          )}
        </Pressable>
      </View>
    );
  };

  // ------------------------------------
  // MAIN RENDER
  // ------------------------------------

  if (!contestants.length) return null;

  return (
    <Animated.View
      pointerEvents="box-none"
      className="absolute top-0 left-0 right-0"
      style={{
        zIndex: 20,
        elevation: 20,
        transform: [{ translateY }],
      }}
    >
      {/* --------------------------------
          CONTESTANT CAROUSEL
      -------------------------------- */}

      <Animated.View
        pointerEvents={isExpanded && show ? "auto" : "none"}
        style={{
          width: "100%",
          height: CAROUSEL_HEIGHT,
          opacity: cardsOpacity,
        }}
      >
        {/* CINEMATIC STAGE SHADE */}
        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(5,8,13,0.76)",
            "rgba(5,8,13,0.84)",
            "rgba(5,8,13,0.55)",
            "transparent",
          ]}
          locations={[0, 0.45, 0.75, 1]}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: height / 3,
          }}
        />

        {/* CONTESTANT LIST */}
        <View
          style={{
            width: "100%",
            height: CAROUSEL_HEIGHT,
            paddingTop: 12,
          }}
        >
          <Animated.FlatList
            data={contestants}
            horizontal
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            showsHorizontalScrollIndicator={false}
            bounces={false}
            overScrollMode="never"
            decelerationRate="normal"
            contentContainerStyle={{
              paddingHorizontal: HORIZONTAL_PADDING,
              alignItems: "center",
            }}
          />
        </View>
      </Animated.View>

      {/* --------------------------------
          PERMANENT SWIPE HANDLE
      -------------------------------- */}

      <View
        {...panResponder.panHandlers}
        accessible
        accessibilityRole="button"
        accessibilityLabel={
          isExpanded
            ? "Swipe up or tap to hide contestants"
            : "Swipe down or tap to show contestants"
        }
        accessibilityHint="Controls the visibility of the contestants carousel"
        style={{
          width: "100%",
          height: SCALED_HANDLE_HEIGHT,
          overflow: "hidden",
          borderBottomLeftRadius: 32,
          borderBottomRightRadius: 32,
          alignItems: "center",
          justifyContent: "center",
          elevation: 12,
        }}
      >
        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(15,22,32,0.68)",
            "rgba(8,13,21,0.69)",
          ]}
          style={{
            position: "absolute",
            width: "100%",
            height: "100%",
          }}
        />

        <View
          pointerEvents="none"
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            marginTop: 5,
            gap: 8,
          }}
        >
          {isExpanded ? (
            <ChevronUp
              size={scale(17)}
              color="white"
              strokeWidth={3}
            />
          ) : (
            <ChevronDown
              size={scale(17)}
              color="white"
              strokeWidth={3}
            />
          )}

          <Text
            style={{
              color: "white",
              fontSize: scale(9),
              fontWeight: "600",
              letterSpacing: 1.6,
            }}
          >
            {isExpanded
              ? "Swipe up to hide"
              : "Swipe down to view"}
          </Text>

          {isExpanded ? (
            <ChevronUp
              size={scale(15)}
              color="white"
              strokeWidth={3}
            />
          ) : (
            <ChevronDown
              size={scale(15)}
              color="white"
              strokeWidth={3}
            />
          )}
        </View>
      </View>
    </Animated.View>
  );
}
