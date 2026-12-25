
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  SectionList,
  useWindowDimensions,
} from "react-native";
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from "react-native-reanimated";
import { Gesture, GestureDetector } from "react-native-gesture-handler";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useGlobalContext } from "../../../context/GlobalProvider";

import DisplayArenaNotification from "../sections/DisplayArenaNotification";
import DisplaySocialNotification from "../sections/DisplaySocialNotification";
import DisplayStageNotification from "../sections/DisplayStageNotifications";
import { NotificationIcon } from "../../header/custom/notificationIcon";

// Replace this path with the actual NotificationIcon component path.


const COLORS = {
  background: "#080808",
  gold: "#E8B95A",
  goldLight: "#FFE3A3",
  muted: "#A0A0A6",
  secondary: "#85858D",
};

const AnimatedSectionList = Animated.createAnimatedComponent(SectionList);

const FILTERS = [
  {
    key: "all",
    label: "All notifications",
    description: "Everything happening across your community.",
    icon: "view-grid-outline",
  },
  {
    key: "arena",
    label: "Arenas",
    description: "Updates, activity and competition in your arenas.",
    icon: "shield-star-outline",
  },
  {
    key: "stage",
    label: "Stages",
    description: "Performances and updates from talent stages.",
    icon: "theater",
  },
  {
    key: "social",
    label: "Social",
    description: "Friend requests and community connections.",
    icon: "account-multiple-outline",
  },
  {
    key: "admin",
    label: "Admin",
    description: "Important announcements and platform updates.",
    icon: "shield-account-outline",
  },
];

const getDateGroup = (createdAt) => {
  if (!createdAt) return "EARLIER";

  const date = new Date(createdAt);
  if (Number.isNaN(date.getTime())) return "EARLIER";

  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);

  const notificationDate = new Date(
    date.getFullYear(),
    date.getMonth(),
    date.getDate()
  );

  if (notificationDate.getTime() === today.getTime()) return "TODAY";
  if (notificationDate.getTime() === yesterday.getTime()) return "YESTERDAY";

  return "EARLIER";
};

const getNotificationFilter = (category) => {
  switch (category) {
    case "arena":
      return "arena";
    case "competition":
      return "stage";
    case "friends":
      return "social";
    case "admin":
    case "system":
      return "admin";
    default:
      return null;
  }
};

export default function NotificationDrawer({ visible, onClose }) {
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const drawerWidth = width * 0.99;

  const translateX = useSharedValue(drawerWidth);
  const flatListRef = useRef(null);

  const [activeFilter, setActiveFilter] = useState("all");
  const [menuOpen, setMenuOpen] = useState(false);

  const {
    notifications = [],
    setNotifications,
    user,
    scale,
  } = useGlobalContext();

  const s = (value) =>
    typeof scale === "function" ? scale(value) : value;

  const selectedFilter =
    FILTERS.find((filter) => filter.key === activeFilter) || FILTERS[0];

  // --------------------------------------------------
  // DRAWER ANIMATION
  // --------------------------------------------------

  useEffect(() => {
    if (visible) {
      translateX.value = withSpring(0, {
        damping: 20,
        stiffness: 150,
        mass: 0.85,
        overshootClamping: true,
      });
    } else {
      translateX.value = withTiming(drawerWidth, { duration: 260 });
      setMenuOpen(false);
    }
  }, [visible, drawerWidth]);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  // --------------------------------------------------
  // FILTERING AND SORTING
  // --------------------------------------------------

  const filteredNotifications = useMemo(() => {
    const filtered =
      activeFilter === "all"
        ? [...notifications]
        : notifications.filter(
            (notification) =>
              getNotificationFilter(notification.category) === activeFilter
          );

    return filtered.sort(
      (a, b) =>
        new Date(b.updatedAt || b.createdAt || 0).getTime() -
        new Date(a.updatedAt || a.createdAt || 0).getTime()
    );
  }, [notifications, activeFilter]);

  const sections = useMemo(() => {
    const groups = {
      TODAY: [],
      YESTERDAY: [],
      EARLIER: [],
    };

    filteredNotifications.forEach((notification) => {
      groups[getDateGroup(notification.createdAt)].push(notification);
    });

    return Object.entries(groups)
      .filter(([_, data]) => data.length > 0)
      .map(([title, data]) => ({ title, data }));
  }, [filteredNotifications]);

  const getFilterCount = (filter) => {
    if (filter === "all") return notifications.length;

    return notifications.filter(
      (notification) =>
        getNotificationFilter(notification.category) === filter
    ).length;
  };

  const selectFilter = (key) => {
    setActiveFilter(key);
    setMenuOpen(false);

    requestAnimationFrame(() => {
      flatListRef.current?.scrollToLocation?.({
        sectionIndex: 0,
        itemIndex: 0,
        animated: false,
      });
    });
  };

  // --------------------------------------------------
  // CLOSE DRAWER
  // --------------------------------------------------

  const closeDrawer = () => {
    setMenuOpen(false);
    onClose?.();
  };

  // --------------------------------------------------
  // SWIPE RIGHT TO CLOSE
  // --------------------------------------------------

  const nativeGesture = Gesture.Native();

  const panGesture = Gesture.Pan()
    .activeOffsetX(12)
    .failOffsetY([-12, 12])
    .simultaneousWithExternalGesture(nativeGesture)
    .onUpdate((event) => {
      translateX.value = Math.max(0, event.translationX);
    })
    .onEnd((event) => {
      const shouldClose =
        event.translationX > drawerWidth * 0.22 ||
        event.velocityX > 700;

      if (shouldClose) {
        translateX.value = withTiming(
          drawerWidth,
          { duration: 220 },
          (finished) => {
            if (finished) runOnJS(closeDrawer)();
          }
        );
      } else {
        translateX.value = withSpring(0, {
          damping: 20,
          stiffness: 160,
        });
      }
    });

  // --------------------------------------------------
  // NOTIFICATION RENDERER
  // --------------------------------------------------

  const renderNotification = ({ item }) => {
    switch (item.category) {
      case "competition":
        return (
          <DisplayStageNotification
            notification={item}
            setNotifications={setNotifications}
            user={user}
          />
        );

      case "arena":
        return (
          <DisplayArenaNotification
            notification={item}
            setNotifications={setNotifications}
            user={user}
          />
        );

      case "friends":
        return (
          <DisplaySocialNotification
            notification={item}
            setNotifications={setNotifications}
            user={user}
          />
        );

      default:
        return null;
    }
  };

  // --------------------------------------------------
  // SECTION HEADER
  // --------------------------------------------------

  const renderSectionHeader = ({ section }) => (
    <View
      style={{
        paddingHorizontal: s(13),
        paddingTop: s(13),
        paddingBottom: s(8),
        flexDirection: "row",
        alignItems: "center",
      }}
    >
      <Text
        style={{
          color: COLORS.goldLight,
          fontSize: s(9),
          fontWeight: "800",
          letterSpacing: s(1.5),
        }}
      >
        {section.title}
      </Text>

      <View
        style={{
          flex: 1,
          height: 1,
          marginLeft: s(11),
          backgroundColor: "rgba(232,185,90,0.13)",
        }}
      />
    </View>
  );

  // --------------------------------------------------
  // EMPTY STATE
  // --------------------------------------------------

  const renderEmptyState = () => (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: s(35),
        paddingBottom: s(45),
      }}
    >
      <View
        style={{
          width: s(66),
          height: s(66),
          borderRadius: s(21),
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: "rgba(232,185,90,0.08)",
          borderWidth: 1,
          borderColor: "rgba(232,185,90,0.25)",
          marginBottom: s(17),
        }}
      >
        <MaterialCommunityIcons
          name="bell-outline"
          size={s(28)}
          color={COLORS.goldLight}
        />
      </View>

      <Text
        style={{
          color: "#F5F3EF",
          fontSize: s(15),
          fontWeight: "800",
          marginBottom: s(7),
        }}
      >
        {activeFilter === "all"
          ? "You're all caught up"
          : "Nothing here yet"}
      </Text>

      <Text
        style={{
          color: COLORS.secondary,
          fontSize: s(11),
          lineHeight: s(17),
          textAlign: "center",
        }}
      >
        {activeFilter === "all"
          ? "Your activity and updates will appear here."
          : `Your ${selectedFilter.label.toLowerCase()} will appear here.`}
      </Text>
    </View>
  );

  if (!visible) return null;

  return (
    <View className="absolute inset-0 z-[9999]">
      {/* BACKDROP */}

      <Pressable
        onPress={closeDrawer}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundColor: "rgba(0,0,0,0.88)",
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
              bottom: 0,
              width: drawerWidth,
              top: insets.top,
              paddingBottom: insets.bottom,
              backgroundColor: COLORS.background,
              borderTopLeftRadius: s(27),
              // borderLeftWidth: 1,
              // borderTopWidth: 1,
              // borderColor: "rgba(232,185,90,0.18)",
              overflow: "hidden",
            },
          ]}
        >
          {/* FIXED HEADER */}

{/* FIXED HEADER */}

<View
  style={{
    // position: "relative",
    zIndex: 50,
    elevation: 50,
    // backgroundColor: "#11100E",
    // borderBottomWidth: 1,
    // borderBottomColor: "rgba(232,185,90,0.14)",
    paddingHorizontal: s(16),
    paddingTop: s(13),
    paddingBottom: s(13),
  }}
>
  <View
    style={{
      flexDirection: "row",
      gap: s(18),
    }}
    className = "items-center"
  >
    {/* LARGE ICON - LEFT SIDE */}

    <View
      style={{
        // width: s(75),
        // alignItems: "start",
        // justifyContent: "end",
      }}
      className = "justify-center items-start"
    >
      <NotificationIcon
        size={s(65)}
        color={COLORS.goldLight}
      />
    </View>

    {/* RIGHT SIDE - TWO VERTICAL SECTIONS */}

    <View
      style={{
        flex: 1,
        // justifyContent: "space-between",
        gap: s(12),
        // height :s(65)
      }}
      className = "justify-end"
     
    >
      {/* TITLE ROW */}

      <View
        style={{
          // minHeight: s(42),
          flexDirection: "row",
          alignItems: "center",
        }}
      >
        <View style={{ flex: 1, justifyContent: "center" }}
        className = "w- full" >
          <Text
            style={{
              color: "#F5F3EF",
              fontSize: s(16),
              fontWeight: "900",
              letterSpacing: 0.4,
            }}
          >
            NOTIFICATIONS
          </Text>

          <Text
            numberOfLines={1}
            style={{
              color: COLORS.secondary,
              fontSize: s(10),
              marginTop: s(2),
            }}
          >
            Your latest community activity
          </Text>
        </View>

        <Pressable
          onPress={closeDrawer}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel="Close notifications"
          style={{
            // width: s(35),
            // height: s(35),
            borderRadius: s(11),
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(255,255,255,0.035)",
            // borderWidth: 1,
            // borderColor: "rgba(255,255,255,0.10)",
            // marginLeft: s(7),
          }}
        >
          <MaterialCommunityIcons
            name="arrow-right"
            size={s(25)}
            color={COLORS.goldLight}
          />
        </Pressable>
      </View>

     
{/* FILTER SELECTOR */}

<Pressable
  onPress={() => setMenuOpen((previous) => !previous)}
  accessibilityRole="button"
  accessibilityState={{ expanded: menuOpen }}
  style={{
    // flex: 1,
    // minHeight: s(36),
    flexDirection: "row",
    // alignItems: "flex-end",
    justifyContent: "space-between",
    // paddingBottom: s(2),
  }}
   className = "items-end"
>
  <View
    style={{
      flexDirection: "row",
      // alignItems: "center",
      // flex: 1,
    }}
       className = "items-end"
  >
    <MaterialCommunityIcons
      name={selectedFilter.icon}
      size={s(15)}
      color={COLORS.goldLight}
    />

    <Text
      numberOfLines={1}
      style={{
        color: COLORS.goldLight,
        fontSize: s(13),
        fontWeight: "800",
        marginLeft: s(14),
        letterSpacing: 0.3,
      }}
      className = "uppercase"
    >
      {selectedFilter.label}
    </Text>

    <MaterialCommunityIcons
      name="unfold-more-horizontal"
      size={s(16)}
      color={COLORS.secondary}
      style={{ marginLeft: s(14) }}
    />
  </View>

  {/* <MaterialCommunityIcons
    name={menuOpen ? "chevron-up" : "chevron-down"}
    size={s(19)}
    color={COLORS.goldLight}
  /> */}
</Pressable>

    </View>
  </View>

  {/* ABSOLUTE DROPDOWN - DOES NOT AFFECT HEADER OR LIST HEIGHT */}

  {menuOpen && (
    <View
      style={{
        position: "absolute",
        zIndex: 50,
        elevation: 50,
        top: "100%",
        left: s(5),
        right: s(5),
        marginTop: s(30),
        padding: s(5),
        borderRadius: s(14),
        backgroundColor: "#191714",
        borderWidth: 1,
        borderColor: "rgba(232,185,90,0.32)",

        shadowColor: "#000",
        shadowOffset: { width: 0, height: s(9) },
        shadowOpacity: 0.45,
        shadowRadius: s(13),
      }}
    >
      {FILTERS.map((filter, index) => {
        const selected = activeFilter === filter.key;
        const count = getFilterCount(filter.key);

        return (
          <React.Fragment key={filter.key}>
            <Pressable
              onPress={() => selectFilter(filter.key)}
              style={{
                minHeight: s(49),
                paddingHorizontal: s(9),
                paddingVertical: s(6),
                flexDirection: "row",
                alignItems: "center",
                borderRadius: s(9),
                backgroundColor: selected
                  ? "rgba(232,185,90,0.10)"
                  : "transparent",
              }}
            >
              <View
                style={{
                  width: s(30),
                  height: s(30),
                  borderRadius: s(9),
                  alignItems: "center",
                  justifyContent: "center",
                  backgroundColor: selected
                    ? "rgba(232,185,90,0.15)"
                    : "rgba(255,255,255,0.045)",
                  marginRight: s(9),
                }}
              >
                <MaterialCommunityIcons
                  name={filter.icon}
                  size={s(18)}
                  color={selected ? COLORS.goldLight : COLORS.muted}
                />
              </View>

              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: selected ? COLORS.goldLight : "#E5E0D8",
                    fontSize: s(12),
                    fontWeight: selected ? "800" : "700",
                  }}
                >
                  {filter.label}
                </Text>

                <Text
                  numberOfLines={1}
                  style={{
                    color: COLORS.secondary,
                    fontSize: s(8),
                    marginTop: s(4),
                  }}
                >
                  {filter.description}
                </Text>
              </View>

              <Text
                style={{
                  color: selected ? COLORS.goldLight : COLORS.secondary,
                  fontSize: s(10),
                  fontWeight: "800",
                  marginRight: s(9),
                }}
              >
                {count}
              </Text>

              {selected && (
                <MaterialCommunityIcons
                  name="check-circle"
                  size={s(16)}
                  color={COLORS.goldLight}
                />
              )}
            </Pressable>

            {index !== FILTERS.length - 1 && (
              <View
                style={{
                  height: 1,
                  marginHorizontal: s(9),
                  backgroundColor: "rgba(255,255,255,0.055)",
                }}
              />
            )}
          </React.Fragment>
        );
      })}
    </View>
  )}
</View>


          {/* NOTIFICATION LIST */}

          <GestureDetector gesture={nativeGesture}>
            <AnimatedSectionList
              ref={flatListRef}
              sections={sections}
              keyExtractor={(item, index) =>
                item._id?.toString() || index.toString()
              }
              renderItem={renderNotification}
              // renderSectionHeader={renderSectionHeader}
              ListEmptyComponent={renderEmptyState}
              showsVerticalScrollIndicator={false}
              stickySectionHeadersEnabled={false}
              keyboardShouldPersistTaps="handled"
              nestedScrollEnabled
              initialNumToRender={8}
              maxToRenderPerBatch={6}
              updateCellsBatchingPeriod={50}
              windowSize={7}
              removeClippedSubviews
              contentContainerStyle={{
                marginTop: s(8),
                paddingBottom: s(12),
                flexGrow: sections.length === 0 ? 1 : undefined,
              }}
            />
          </GestureDetector>

          {/* FIXED FOOTER */}

          <View
            style={{
              backgroundColor: "#080808",
              paddingHorizontal: s(17),
              paddingTop: s(8),
              borderTopWidth: 1,
              borderTopColor: "rgba(232,185,90,0.13)",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: s(8),
                gap: s(7),
              }}
            >
              <MaterialCommunityIcons
                name="creation"
                size={s(13)}
                color={COLORS.gold}
              />

              <Text
                style={{
                  color: COLORS.goldLight,
                  fontSize: s(10),
                  fontWeight: "600",
                  letterSpacing: 0.15,
                }}
              >
                Keep going. Your talent matters.
              </Text>
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </View>
  );
}
