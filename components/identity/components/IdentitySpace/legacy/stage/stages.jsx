
import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  useWindowDimensions,
  FlatList,
} from "react-native";
import {
  useGlobalContext,
} from "../../../../../../context/GlobalProvider";
import { useProfileSpace } from "../../../context/ProfileSpaceContext";
import StagePortalIcon from "../../../../../svgIcons/StagePortalIcon";
import StageCard from "./stageCard/stageCard";
import { Ionicons } from "@expo/vector-icons";

export default function Stages({
  data , title , textHeader , description1 , description2
}) {
  const {
    userTalents,
    favouriteStages,
    spacing,
    scale,
    user,
  } = useGlobalContext();

  

  const {
    activeSpace,
  } = useProfileSpace();

  const [activeStageTab, setActiveStageTab] = useState('myEntries')
  const { width } = useWindowDimensions();

  const [activeStageIndex, setActiveStageIndex] =
    useState(0);

  const [containerWidth, setContainerWidth] =
    useState(0);

  const stageListRef = useRef(null);

  const GOLD = "#E8B95A";

  if (activeSpace !== "legacy") {
    return null;
  }



  const handleArenaSwipe = (event) => {
    if (containerWidth <= 0) return;
    const offsetX =
      event.nativeEvent.contentOffset.x;
    const index = Math.round(
      offsetX / containerWidth
    );
    setActiveStageIndex(index);
  };


  const stages = useMemo(() => {
    const source = data
    return Array.isArray(source) ? source : [];
  }, [activeStageTab, userTalents, favouriteStages]);

  const totalStagePages = stages.length;

  if(!data.length) return null ;

  return (
    <View
      style={{
        paddingHorizontal: spacing(12),
        // paddingTop: spacing(40),
        paddingBottom: spacing(12),
        width,
      }}
      className="justify-center items -center"
    >
      <View style={{
         marginBottom: spacing(16),
         paddingTop: scale(12),
        }}>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: spacing(8),
              }}
            >
             
              <Text
                style={{
                  color: "#E8B95A",
                  fontSize: scale(14),
                  fontWeight: "900",
                  letterSpacing: scale(0.8),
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


      {stages.length > 0 ? 
      (
        <View
          onLayout={(event) =>
            setContainerWidth(
              event.nativeEvent.layout.width
            )
          }
          style={{
            // height: spacing(420),
            width: "100%",
            overflow: "hidden",
          }}
          className="bg- [#050505] justify-center items-center"
        >
          {containerWidth > 0 && (
            <FlatList
              ref={stageListRef}
              key={activeStageTab}
              data={stages}
              horizontal
              pagingEnabled
              showsHorizontalScrollIndicator={false}
              bounces={false}
              keyboardShouldPersistTaps="handled"
              onMomentumScrollEnd={
                handleArenaSwipe
              }
              keyExtractor={(stage, index) =>
                String(
                  stage?._id ||
                  stage?.id ||
                  `stage-${index}`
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
                  <StageCard
                    stage={item}
                    isLast={
                      index ===
                      stages.length - 1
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
          className="items-center b order-2 borde r-[white]/30 justify-center"
          style={{
            height: spacing(420),
            borderRadius: scale(17),
          }}
        >
          <StagePortalIcon size={scale(42)} />

          <Text
            style={{
              marginTop: spacing(9),
              color: "rgba(255,255,255,0.48)",
              fontSize: scale(10),
              fontWeight: "700",
              letterSpacing: scale(0.6),
            }}
          >
            NO Stages
          </Text>
        </View>
      )}

      {/* =========================================
          STAGE CAROUSEL PAGE CONTROLS
      ========================================= */}


        {/* BOTTOM PAGE INDICATOR */}
        {totalStagePages  > 0 && (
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
                    letterSpacing: scale(1.2),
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
                  {Array.from({ length: totalStagePages }).map((_, index) => {
                    const isActive = activeStageIndex === index;
  
                    return (
                      <Pressable
                        key={index}
                        onPress={() => goToPage(index - activeStageIndex)}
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

    </View>
  );
}