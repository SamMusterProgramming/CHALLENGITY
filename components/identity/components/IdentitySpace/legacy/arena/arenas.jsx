

import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  useWindowDimensions,
} from "react-native";

import {
  useGlobalContext,
} from "../../../../../../context/GlobalProvider";

import ArenaPortalIcon
  from "../../../../../svgIcons/ArenaPortalIcon";

import ArenaCard
  from "./arenaCard/ArenaCard";

import { useProfileSpace } from "../../../context/ProfileSpaceContext";

import CreateArenaModal
  from "../../../../../modal/createArenaModal";

import { createArenaByUser } from "../../../../../../apiCalls";



import { Ionicons } from "@expo/vector-icons";

export default function Arenas({
  data , title , textHeader , description1 , description2
}) {
  const {
    // userArenas,
    // userFollowedArenas,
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

  const [activeArenaTab, setActiveArenaTab] =
    useState("myArenas");

  const [activeArenaIndex, setActiveArenaIndex] =
    useState(0);

  const arenaListRef = useRef(null);

  const { width } = useWindowDimensions();

  const [containerWidth, setContainerWidth] =
    useState(0);

  const GOLD = "#E8B95A";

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
    switch (activeArenaTab) {
      case "myArenas":
        setOpenModal(true);
        break;

      default:
        break;
    }
  };

  const arenas = useMemo(() => {
    const source = data
      // activeArenaTab === "myArenas"
      //   ? userArenas
      //   : userFollowedArenas;

    return Array.isArray(source)
      ? source
      : [];
  }, [
    data
  ]);

  const arenaSectionTitle = title
    // activeArenaTab === "myArenas"
    //   ? "My Arenas"
    //   : activeArenaTab === "myFollowings"
    //   ? "My Followings"
    //   : "My Friends";

  const handleArenaTabChange = (tab) => {
    setActiveArenaTab(tab);
    setActiveArenaIndex(0);

    requestAnimationFrame(() => {
      arenaListRef.current?.scrollToOffset({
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

    setActiveArenaIndex(index);
  };

  /*
   * --------------------------------------------------------------------------
   * ARENA CAROUSEL CONTROLS
   * --------------------------------------------------------------------------
   */

  const goToArenaPage = (direction) => {
    const nextPage =
      activeArenaIndex + direction;

    if (
      nextPage < 0 ||
      nextPage >= arenas.length
    ) {
      return;
    }

    arenaListRef.current?.scrollToOffset({
      offset: nextPage * containerWidth,
      animated: true,
    });

    setActiveArenaIndex(nextPage);
  };

  const totalArenaPages = arenas.length;

  if(!data.length) return null ;


  return (
    <View
      style={{
        paddingHorizontal: spacing(12),
        // paddingTop: spacing(20), 
        paddingBottom: spacing(12),
        width,
      }}
      className="justify-center items -center"
    >

   

      {/* =========================================
          ARENA COLLECTION HEADER
      ========================================= */}

      {/* <View
          className="items-start justify-center"
          style={{
            gap : spacing(2)
          }}  >

            <View
              className="flex-row text-start w-full items-center justify-start"
              style={{
                gap: spacing(8),
               
              }}   >

                <View
                  style={{
                    // width: scale(18),
                    flex:1 ,
                    height: "50%",
                    backgroundColor: "rgba(255,1255,255,0.35)",
                  }}
                  className = "flex-1"
               />

                <Text
                  style={{
                    fontSize: scale(16),
                    fontWeight: "900",
                    letterSpacing: scale(0.8),
                    color: "#F5F5F5",
                    textAlign: "center",
                    textShadowColor: "rgba(232,185,90,0.14)",
                    textShadowOffset: { width: 0, height: 1 },
                    textShadowRadius: scale(8),
                  }}  >
                   ARENAS
                </Text>

                <View
                style={{
                  width: scale(18),
                  height: "60%",
                  backgroundColor: "#FFF",
                  marginLeft: spacing(8),
                }}
              />
             
            </View>

      </View> */}
      
      <View style={{
         marginBottom: spacing(16) ,
         paddingTop: scale(12),
        }}>
        
            <View
              style={{
                flexDirection: "row",
                // alignItems: "center",
                marginBottom: spacing(8),
              }}
              className = "items-center"
            >
             

              <Text
                style={{
                  color: "#E8B95A",
                  fontSize: scale(14),
                  fontWeight: "900",
                  letterSpacing: scale(0.8),
                  includeFontPadding : false
                }}
              >
                {textHeader}
              </Text>

              <View
                style={{
                  flex: 1,
                  height: 1,
                  backgroundColor: "gold",
                  marginLeft: spacing(8),
                }}
              />
            </View>

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: scale(12),
                lineHeight: scale(20),
                fontWeight: "400",
                letterSpacing: scale(0.15),
                opacity: 0.82,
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

      {arenas.length > 0 ? (
        <View
          onLayout={(event) =>
            setContainerWidth(
              event.nativeEvent.layout.width
            )
          }
          style={{
            height: spacing(430),
            width: "100%",
            overflow: "hidden",
          }}
          className="bg- [#050505] justify-center items-center"
        >
          {containerWidth > 0 && (
            <FlatList
              ref={arenaListRef}
              data={arenas}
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
                  <ArenaCard
                    arena={item}
                    isLast={
                      index ===
                      arenas.length - 1
                    }
                    width={containerWidth}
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
            height: spacing(380),
            borderRadius: scale(17),
            backgroundColor:
              "rgba(255,255,255,0.018)",
          }}
        >
          <ArenaPortalIcon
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
            NO ARENAS YET
          </Text>
        </View>
      )}

      {/* =========================================
          ARENA CAROUSEL PAGE CONTROLS
      ========================================= */}

       {/* BOTTOM PAGE INDICATOR */}
       {totalArenaPages  > 0 && (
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
                  fontSize: scale(11),
                  fontWeight: "700",
                  letterSpacing: 0.8,
                }}
              >
               {title}
              </Text>

              <View
                className="flex-row items-center"
                style={{
                  marginLeft: scale(14),
                  gap: scale(6),
                }}
              >
                {Array.from({ length: totalArenaPages }).map((_, index) => {
                  const isActive = activeArenaIndex === index;

                  return (
                    <Pressable
                      key={index}
                      onPress={() => goToPage(index - activeArenaIndex)}
                      hitSlop={7}
                      style={{
                        width: isActive ? scale(10) : scale(6),
                        height: scale(6),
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
                  fontSize: scale(9),
                  fontWeight: "700",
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