
import React, { useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Pressable,
  useWindowDimensions,
  FlatList,
} from "react-native";

import {
  useGlobalContext,
} from "../../../../../../context/GlobalProvider";

// import ArenaPortalIcon
//   from "../../../../../svgIcons/ArenaPortalIcon");

// import CountryFlag
//   from "../../../../../common/CountryFlag");

// import ArenaCard
//   from "./arenaCard/ArenaCard";

import { useProfileSpace } from "../../../context/ProfileSpaceContext";
import CreateArenaModal from "../../../../../modal/createArenaModal";
import { createArenaByUser } from "../../../../../../apiCalls";
import { LinearGradient } from "expo-linear-gradient";
import DiamandSeperator from "../../../../../custom/diamandSeperator";
import StagePortalIcon from "../../../../../svgIcons/StagePortalIcon";
import StageTabs from "./stageTabs";
import StageCard from "./stageCard/stageCard";
import ArenaFooter from "../arena/arenaFooter/arenaFooter";
import { Ionicons } from "@expo/vector-icons";
import SectionTrail from "../../../../../identity/components/IdentitySpace/legacy/custom/sectionTrail";

export default function Stages({
  data , title , profile , textHeader , description1 , description2
}) {
  const {
    setSelectedArena,
    setUserArenas,
    spacing,
    scale,
    user,
    // openModal,setOpenModal
  } = useGlobalContext();

  

  const {
    activeSpace,
    changeSpace,
  } = useProfileSpace();

  const [openModal, setOpenModal] = useState(false);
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

  const createArena = async (d) => {
    const data = await createArenaByUser(user._id, d);

    if (data.message) return;

    setUserArenas(data.arenas);
    setSelectedArena(data.selectedArena);
  };

  const handleArenaSwipe = (event) => {
    if (containerWidth <= 0) return;
    const offsetX =
      event.nativeEvent.contentOffset.x;
    const index = Math.round(
      offsetX / containerWidth
    );
    setActiveStageIndex(index);
  };

  const handleArenaTabChange = (tab) => {
    setActiveStageTab(tab);
    setActiveStageIndex(0);

    requestAnimationFrame(() => {
      stageListRef.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    });
  };

  const stages = useMemo(() => {
    const source = data
      // activeStageTab === "myEntries"
      //   ? userTalents
      //   : FavouriteStages;
    return Array.isArray(source) ? source : [];
  }, [activeStageTab]);

  const stageSectionTitle = title
    // activeStageTab === "myEntries"
    //   ? "My Stages"
    //   : activeStageTab === "myFavourites"
    //   ? "My Favourites"
    //   : "My Friends";

  /*
   * --------------------------------------------------------------------------
   * STAGE CAROUSEL CONTROLS
   * --------------------------------------------------------------------------
   */

  const goToStagePage = (direction) => {
    const nextPage =
      activeStageIndex + direction;

    if (
      nextPage < 0 ||
      nextPage >= stages.length
    ) {
      return;
    }

    stageListRef.current?.scrollToOffset({
      offset: nextPage * containerWidth,
      animated: true,
    });

    setActiveStageIndex(nextPage);
  };

  const totalStagePages = stages.length;

  if(!data.length) return null ;

  return (
    <View
      style={{
        paddingHorizontal: spacing(12),
        // paddingTop: spacing(26),
        paddingBottom: spacing(22),
        width,
      }}
      className="justify-center items -center"   >

    


      {/* =========================================
          stage COLLECTION HEADER
       ========================================= */}

   
      <View style={{
         marginBottom: spacing(20),
         paddingTop: scale(12),
        }}>

            <View
              style={{
                flexDirection: "row",
                // alignItems: "center",
                marginBottom: spacing(8),
              }}
              className = "gap-2 items-end">
             
              <Text
                style={{
                  color: "#E8B95A",
                  fontSize: scale(14),
                  // fontWeight: "900",
                  letterSpacing: scale(0.8),
                }}
                className = "font-bold">
                {textHeader}
              </Text>
              <SectionTrail type="stage" />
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
      

      {stages.length > 0 ? 
      (
        <View
          onLayout={(event) =>
            setContainerWidth(
              event.nativeEvent.layout.width
            )
          }
          style={{
            // height: spacing(430),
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
                    profile={profile}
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
            height: spacing(160),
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

      {totalStagePages > 0 && (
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

    
      {/* <View
        style = {{
          paddingVertical: scale(16),
        }}
      >
        <ArenaFooter
          scale={scale}
          spacing={spacing}
          onPress={null}
          activeArenaTab={null}
        />
      </View> */}

     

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