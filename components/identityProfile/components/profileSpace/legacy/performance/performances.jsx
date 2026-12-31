import React, { useCallback, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  useWindowDimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  useGlobalContext,
} from "../../../../../../context/GlobalProvider";
import ArenaPortalIcon
  from "../../../../../svgIcons/ArenaPortalIcon";
import { useProfileSpace } from "../../../context/ProfileSpaceContext";
import CreateArenaModal
  from "../../../../../modal/createArenaModal";

import { createArenaByUser } from "../../../../../../apiCalls";

// import ArenaFooter from "./arenaFooter/arenaFooter";

import ArenaFooter from "../arena/arenaFooter/arenaFooter";
import RisingStarIcon from "../../../../../svgIcons/RisingStarIcon";
import PerformanceTabs from "./performanceTabs";
import PerformanceCard from "./performanceCard/performanceCard";
import SectionTrail from "../../../../../identity/components/IdentitySpace/legacy/custom/sectionTrail";
import { getArenaById } from "../../../../../../apiCalls/arenas";
import { router } from "expo-router";
import FeaturedCard from "../../../../../discovery/cards/FeaturedCard";

export default function Performances({
  data , title , textHeader , description1 , description2
}) {
  const {
    userSpotlights,
    userArenas,
    userFollowedArenas,
    setSelectedArena,
    setUserArenas,
    spacing,
    scale,
    user,
  } = useGlobalContext();

  const {
    activeSpace,
  } = useProfileSpace();

  const [openModal, setOpenModal] = useState(false);

  const [activePerformanceTab, setActivePerformanceTab] =
    useState("myPerformances");

  const [activePerformanceIndex, setActivePerformanceIndex] = useState(0);
  const performanceListRef = useRef(null);
  const { width } = useWindowDimensions();
  const [containerWidth, setContainerWidth] =
    useState(0);

  if (activeSpace !== "legacy") {
    return null;
  }

  const createArena = async (d) => {
    const data = await createArenaByUser(
      user._id,
      d
    );
    if (data.message) return;
    setUserArenas(data.arenas);
    setSelectedArena(data.selectedArena);
  };

  const handleAction = () => {
    switch (activePerformanceTab) {
      case "myArenas":
        setOpenModal(true);
        break;

      default:
        break;
    }
  };

  const isSpotlight = (post) =>
    post?.globalSpotlight?.spotlight === true ||
    post?.regionalSpotlight?.spotlight === true ||
    post?.localSpotlight?.spotlight === true;

  const allPerformances = userArenas.flatMap((arena) =>
    Array.isArray(arena.posts)
      ? arena.posts
      : []
  );

  const spotlights = userArenas.flatMap((arena) =>
    Array.isArray(arena.posts)
      ? arena.posts.filter(isSpotlight)
      : []
  );

  const performances = useMemo(() => {
    const performs = userArenas.flatMap((arena) =>
      Array.isArray(arena.posts)
        ? arena.posts
        : []
    );

   const source = data
      // activePerformanceTab === "myPerformances"
      //   ? allPerformances
      //   : spotlights;

    return Array.isArray(source)
      ? source
      : [];
  }, [
    activePerformanceTab,
    userSpotlights,
    userFollowedArenas,
  ]);

  const arenaSectionTitle = title
    // activePerformanceTab === "myPerformances"
    //   ? "My Performances"
    //   : activePerformanceTab === "mySpotlights"
    //   ? "My Spotlights"
    //   : "My Friends";

  const handleArenaTabChange = (tab) => {
    setActivePerformanceTab(tab);
    setActivePerformanceIndex(0);

    requestAnimationFrame(() => {
      performanceListRef.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    });
  };

  const handleArenaSwipe = (event) => {
    if (containerWidth <= 0) return;

    const offsetX =
      event.nativeEvent.contentOffset.x;

    const index = Math.round(
      offsetX / containerWidth
    );

    setActivePerformanceIndex(index);
  };

  /* =========================================
      PERFORMANCE PAGE CONTROLS
     ========================================= */

  const totalPages = performances.length;

  const openPerformance = useCallback(
    async(post) => {
      if (!post?._id) return;
      const arena = await getArenaById(user._id , post.arena._id)

      // // Prepare the complete arena feed.
      const posts = (arena.posts ?? []).map((p) => ({
        ...p,
        arena: {
          arenaName: arena.arenaName,
          talentType: arena.talentType,
          region: arena.region,
          profileImage: arena.profileImage,
        },
        owner: {
          ...p.owner,
        },
      }));
  
      // // Find the selected performance.
      const selected = posts.find(
        (p) => String(p._id) === String(post._id)
      );
  
      // // Always put the selected performance first.
      const reorderedPosts = selected
        ? [
            selected,
            ...posts.filter(
              (p) => String(p._id) !== String(post._id)
            ),
          ]
        : posts;
  
      const playbackSession = {
        type: "arena",
  
        selectedPostId: post._id.toString(),
        selectedPerformance: selected || post,
        selectedArena: arena,
  
        filters: {
          countryCode: arena.region,
          talentType: arena.talentType,
        },
  
        initialData: {
          performances: reorderedPosts,
          page: 1,
          hasMore: false,
        },
  
        source: {
          current: "arena",
        },
      };
  
      router.push({
        pathname: "/arenaPerformancePlayer",
        params: {
          playbackSession: JSON.stringify(playbackSession),
        },
      });
    },
  );
  
  if(!data.length) return null ;


  return (
    <View
        style={{
          paddingHorizontal: spacing(12),
          // paddingTop: spacing(26),
          paddingBottom: spacing(22),
          width,
        }}
        className="justify-center items -center"
      >

      {/* =========================================
          SPOTLIGHTS COLLECTION HEADER
      ========================================= */}
      <View style={{
         marginBottom: spacing(20) ,
         paddingTop: scale(12),
        }}>
        
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: spacing(12),
              }}
              className = "gap-2 items-end">
          
              <Text
                style={{
                  color: "#E8B95A",
                  fontSize: scale(13),
                  // fontWeight: "800",
                  // letterSpacing: scale(0.8),
                }}
                className = "font-bold">
                {textHeader}
              </Text>
              <SectionTrail type="performance" />
            </View>

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: scale(12),
                lineHeight: scale(20),
                fontWeight: "500",
                letterSpacing: scale(0.15),
                opacity: 0.92,
              }}
            >
              {description1}
              <Text
                style={{
                  color: "#E8B95A",
                  fontWeight: "700",
                }}
              >
                performances
              </Text>
              {description2}
            </Text>

      </View>


      {/* =========================================
          ARENA COLLECTION
          ========================================= */}

      {performances.length > 0 ? (
        <View
          onLayout={(event) =>
            setContainerWidth(
              event.nativeEvent.layout.width
            )
          }
          style={{
            height: spacing(420),
            width: "100%",
            overflow: "hidden",
          }}
          className="bg-[#050505] justify-center items-center"
        >
          {containerWidth > 0 && (
            <FlatList
              ref={performanceListRef}
              key={activePerformanceTab}
              data={performances}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled"
              onMomentumScrollEnd={
                handleArenaSwipe
              }
              keyExtractor={(arena, index) =>
                String(
                  arena?._id ||
                  arena?.id ||
                  `arena-${index}`
                )
              }
              renderItem={({
                item,
                index,
              }) => (
                <View
                  style={{
                    width: containerWidth,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                >
                   <FeaturedCard
                    entry={item}
                    width={containerWidth}
                    height={width / 1.5}
                    setSelectedPost={openPerformance}
                  />
                 
                </View>
              )}
              removeClippedSubviews={false}
            />
          )}
        </View>
      ) : (
        <View
          className="items-center justify-center"
          style={{
            height: spacing(160),
            borderRadius: scale(17),
            backgroundColor:
              "rgba(255,255,255,0.018)",
          }}
        >
          <RisingStarIcon
            size={scale(42)}
          />

          <Text
            style={{
              marginTop: spacing(9),
              color:
                "rgba(255,255,255,0.68)",
              fontSize: scale(11),
              fontWeight: "700",
              letterSpacing: scale(0.6),
            }}
          >
            NO SPOTLIGHT YET
          </Text>
        </View>
      )}

         {/* BOTTOM PAGE INDICATOR */}
         {totalPages > 0 && (
              <View
                    style={{
                      width: "100%",
                      flexDirection: "row",
                      alignItems: "center",
                      justifyContent: "space-between",
                      marginTop: spacing(16),
                      paddingHorizontal: scale(5),
                      borderRadius: scale(12),
                    }}  >
                      {/* TITLE + PAGINATION DOTS */}
                      <View className="flex-row items-center flex-1">
                        <Text
                          style={{
                            color: "#FFFFFF",
                            fontSize: scale(13),
                            fontWeight: "700",
                            letterSpacing: 0.8,
                          }}
                        >
                         {title} {totalPages}
                        </Text>
          
                        <View
                          className="flex-row items-center"
                          style={{
                            marginLeft: scale(14),
                            gap: scale(6),
                          }}
                        >
                          {Array.from({ length: totalPages }).map((_, index) => {
                            const isActive = activePerformanceIndex === index;
          
                            return (
                              <Pressable
                                key={index}
                                onPress={() => goToPage(index - activePerformanceIndex)}
                                hitSlop={7}
                                style={{
                                  width: isActive ? scale(8) : scale(8),
                                  height: scale(8),
                                  borderRadius: scale(10),
                                  backgroundColor: isActive
                                    ? "#E8B95A"
                                    : "rgba(255,255,255,0.48)",
                                }}
                              />
                            );
                          })}
                        </View>
                      </View>
          
                      {/* VIEW ALL STAGES */}
                      <Pressable
                        onPress={() => {
                          // Open your full stages list here
                        }}
                        hitSlop={8}
                        className="flex-row items-center"
                        style={{
                          // paddingHorizontal: scale(11),
                          paddingVertical: scale(8),
                          // borderRadius: scale(20),
                          // backgroundColor: "rgba(232,185,90,0.11)",
                        }}
                      >
                        <Text
                          style={{
                            color: "#E8B95A",
                            fontSize: scale(11),
                            fontWeight: "600",
                            letterSpacing: scale(0.8),
                          }}
                        >
                          VIEW ALL
                        </Text>
          
                        <Ionicons
                          name="arrow-forward"
                          size={scale(13)}
                          color="#E8B95A"
                          style={{ marginLeft: scale(6) }}
                        />
                      </Pressable>
                </View>
        )}

      {openModal && (
        <CreateArenaModal
          user={user}
          isVisible={openModal}
          setIsVisible={setOpenModal}
          onCreateArena={createArena}
        />
      )}

    </View>
  );
}