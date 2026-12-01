
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Image,
} from 'react-native'

import React, { useState } from 'react'
import { MotiView, AnimatePresence } from 'moti'

import {
  AntDesign,
  MaterialCommunityIcons,
  Feather,
} from '@expo/vector-icons'

import { router } from 'expo-router'

import {
  countries,
  stageIcons,
} from '../../../utilities/TypeData'

import { useGlobalContext } from '../../../context/GlobalProvider'
import { formatCount, talentAvatar } from '../../../helper'
import TalentIconSelector from '../../common/talentIconSelector'
import CountryFlag from '../../common/CountryFlag'
import { LinearGradient } from 'expo-linear-gradient'
import MarqueeText from '../custom/marqueeText'


export default function StageMenu({
  height,
  width,
  actionType,
  isFavourite,
  handleRefresh,
  stage,
  // setstage,
  globalRefresh,
  edition,
  isRefreshing,
  setOpenParticipationModal
}) {

  const { openShare, scale, spacing } = useGlobalContext()

  const [menuOpen, setMenuOpen] = useState(false)
  const [openStagesMenu, setOpenStagesMenu] = useState(false)
  const [selected, setSelected] = useState("stage")

  const region = countries.find(
    c => c.code === stage.region
  )


  /* ---------------- COVER IMAGE ---------------- */

  const stageCoverUri =
    typeof stage.coverImage === "string"
      ? stage.coverImage
      : stage.coverImage?.publicUrl ||
        stage.cover?.publicUrl ||
        stage.cover?.signedUrl ||
        talentAvatar[stage.talentType?.toLowerCase()]?.publicUrl

  /* ---------------- STAGE COUNTS ---------------- */

  const contestantCount = stage.contestants?.length || 0
  const queueCount = stage.queue?.length || 0
  const eliminationCount = stage.eliminations?.length || 0

  const performanceCount =
    stage.contestants?.reduce(
      (total, contestant) =>
        total + (contestant.performances?.length || 0),
      0
    ) || 0

  /* ---------------- MENU ACTIONS ---------------- */

  const menuActions = [
    {
      key: "refresh",
      label: "Refresh",
      icon: isRefreshing ? (
        <ActivityIndicator
          size="small"
          color="#c0c0c0"
        />
      ) : (
        <AntDesign
          name="reload"
          size={scale(21)}
          color="#c0c0c0"
        />
      ),
      onPress: () => {
        setMenuOpen(false)
        handleRefresh()
      },
    },
    {
      key: "participation",
      label: "My Entry",
      icon: (
        <MaterialCommunityIcons
          name="trophy-outline"
          size={scale(22)}
          color="#c0c0c0"
        />
      ),
      onPress: () => {
        setOpenParticipationModal(true)
        setMenuOpen(false)
      },
    },
    {
      key: "favorite",
      label: isFavourite ? "Remove Favorite" : "Add Favorite",
      icon: (
        <MaterialCommunityIcons
          name={isFavourite ? "heart" : "heart-outline"}
          size={scale(22)}
          color={isFavourite ? "#ff4d4d" : "#c0c0c0"}
        />
      ),
      onPress: () => {
        setMenuOpen(false)

        !isFavourite
          ? actionType("addFavourite")
          : actionType("removeFavourite")
      },
    },
    {
      key: "share",
      label: "Share",
      icon: (
        <MaterialCommunityIcons
          name={isFavourite ? "share" : "share-outline"}
          size={scale(22)}
          color="#c0c0c0"
        />
      ),
      onPress: () => openShare({
        category: "competition",
        type: "shared_competition",
        _id: stage._id,
        name: stage.name,
        region: stage.region,
        talent: stage.name,
        // ownerId: arena.owner_id,
        // postId : item._id
      }),
    },
    {
      key: "help",
      label: "Help",
      icon: (
        <MaterialCommunityIcons
          name="help-circle-outline"
          size={scale(22)}
          color="#c0c0c0"
        />
      ),
      onPress: () => {
        setMenuOpen(false)
        actionType("help")
      },
    },
    {
      key: "close",
      label: "Close",
      icon: (
        <AntDesign
          name="close"
          size={scale(21)}
          color="#c0c0c0"
        />
      ),
      onPress: () => {
        setMenuOpen(false)

        !globalRefresh &&
          router.back()
      },
    },
  ]

  return (

    <MotiView
      from={{
        opacity: 0,
        translateY: height * 0.3
      }}
      animate={{
        opacity: 1,
        translateY: 0
      }}
      transition={{
        type: "timing",
        duration: 450
      }}
      style={{
        height,
        width,
        position: "absolute",
        bottom: 0,
        zIndex: 30,
      }}
    >

      {/* FULL COVER BACKGROUND */}

      <View
        className="flex-1 w-full overflow-hidden"
        style={{
          height: "100%",
          paddingBottom: spacing(10)
        }}
      >

        <LinearGradient
          colors={["#00601F", "#E2BD68", "#00601F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            height: 3.5,
            width: "100%",
          }}
        />

        {/* DARK CINEMATIC OVERLAY */}

        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(4,6,10,0.26)",
            "rgba(4,6,10,0.34)",
            "rgba(4,6,10,0.29)",
            "rgba(4,6,10,0.46)",
          ]}
          locations={[0, 0.30, 0.65, 1]}
          style={{
            position: "absolute",
            width: "50%",
            height: "100%",
          }}
        />

        {/* ADDITIONAL DARK CENTER LAYER */}

        {/* <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0,0,0,0.12)",
          }}
        /> */}

        {/* GOLD TOP EDGE */}

        {/* <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: 1,
            backgroundColor: "rgba(231,203,131,0.45)",
          }}
        /> */}

        {/* MAIN CONTENT */}

        <View
          className="flex-1  justify-between"
          style={{
            paddingHorizontal: spacing(16),
            // paddingTop: spacing(6),
            paddingBottom: spacing(10),
          }}
        >

          {/* STAGE NAME + MARQUEE */}

          <View
            className=" w-full mt-4 items-start"
          >

            <View
              className="flex-row justify-between items-end w-full "
            >
              <Text
                numberOfLines={1}
                className="text-white"
                style={{
                  fontSize: scale(17),
                  fontWeight: "900",
                  letterSpacing: 0.7,
                  textShadowColor: "rgba(0,0,0,0.95)",
                  textShadowRadius: 8,
                  textShadowOffset: {
                    width: 0,
                    height: 2,
                  },
                }}
              >
                {stage.name}
              </Text>

              {/* STAGE INFORMATION */}

            </View>

            {/* LIMITED MARQUEE WIDTH */}

            <View
              style={{
                marginTop: spacing(10),
                width: Math.min(width * 0.5, scale(185)),
                maxWidth: "100%",
                height: scale(25),
                overflow: "hidden",
                borderRadius: scale(6),
                backgroundColor: "rgba(214,173,92,0.07)",
                borderWidth: 0.6,
                borderColor: "rgba(214,173,92,0.25)",
                justifyContent: "center",
              }}
            >
                {/* LEFT FADE */}
                <LinearGradient
                  colors={[
                    "rgba(10,10,10,0.95)",
                    "rgba(10,10,10,0)",
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    left: 0,
                    top: 0,
                    bottom: 0,
                    width: scale(13),
                    zIndex: 2,
                  }}
                />

                {/* RIGHT FADE */}
                <LinearGradient
                  colors={[
                    "rgba(10,10,10,0)",
                    "rgba(10,10,10,0.95)",
                  ]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  pointerEvents="none"
                  style={{
                    position: "absolute",
                    right: 0,
                    top: 0,
                    bottom: 0,
                    width: scale(13),
                    zIndex: 2,
                  }}
                />

                <MarqueeText
                  text="  SEMI-FINAL  ✦  4 CONTESTANTS ON STAGE  "
                  speed={30}
                  gap={25}
                  containerClassName="w-full justify-center"
                  textClassName="text-yellow-200 text-xs font-semibold"
                  containerStyle={{
                    height: scale(25),
                    justifyContent: "center",
                  }}
                />
            </View>

            {/* </View> */}

          </View>

          {/* TALENT + REGION + STAGE INFORMATION */}

          <View
            className="flex-row mt-auto items-center fle x-1 justify-between"
            style={{
              marginBottom: spacing(16),
            }}
          >

            {/* TALENT */}

            <View
              className="flex-row items-center fl ex-1"
            >

              <View
                className="items-center p-1 justify-center"
                style={{
                  // width: scale(32),
                  // height: scale(32),
                  borderRadius: scale(5),
                  backgroundColor: "rgba(0,0,0,0.78)",
                  borderWidth: 1,
                  borderColor: "rgba(231,203,131,0.32)",
                  marginRight: spacing(7),
                }}
              >
                <TalentIconSelector
                  code={stage.talentType}
                  size={scale(16)}
                />
              </View>

              <View style={{ flexShrink: 1 }}>
                <Text
                  numberOfLines={1}
                  className="text-white"
                  style={{
                    fontSize: scale(11),
                    fontWeight: "800",
                  }}
                >
                  {stage.talentType?.toUpperCase() || "TALENT"}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.68)",
                    fontSize: scale(8),
                    marginTop: 1,
                  }}
                >
                  Talent category
                </Text>
              </View>

            </View>

            {/* REGION */}

            <View
              style={{
                marginLeft: spacing(16)
              }}
              className="flex-row items-center fle x-1 justify-center"
            >

              <View
                className="items-center p-1 justify-center"
                style={{
                  // width: scale(32),
                  // height: scale(32),
                  borderRadius: scale(5),
                  backgroundColor: "rgba(0,0,0,0.78)",
                  borderWidth: 1,
                  borderColor: "rgba(231,203,131,0.32)",
                  marginRight: spacing(7),
                }}
                
              >
                <CountryFlag
                  code={stage.region}
                  size={scale(15)}
                />
              </View>

              <View style={{ flexShrink: 1 }}>
                <Text
                  numberOfLines={1}
                  className="text-white"
                  style={{
                    fontSize: scale(11),
                    fontWeight: "800",
                  }}
                >
                  {region?.name || stage.region || "Worldwide"}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.68)",
                    fontSize: scale(8),
                    marginTop: 1,
                  }}
                >
                  Region
                </Text>
              </View>

            </View>

            <View
              className=" flex-row items-center gap-2 justify-end flex-1"
            >
              <View
                className="items-center gap-1"
                style={{
                  marginHorizontal: spacing(8),
                }}
              >
                <Text
                  style={{
                    color: "#Fff",
                    fontSize: scale(13),
                    fontWeight: "900",
                  }}
                >
                  {formatCount(contestantCount)}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.76)",
                    fontSize: scale(7),
                    fontWeight: "600",
                  }}
                >
                  ON STAGE
                </Text>
              </View>

              <View
                style={{
                  width: 1,
                  height: scale(23),
                  backgroundColor: "rgba(255,255,255,0.28)",
                }}
              />

              <View
                className="items-center gap-1"
                style={{
                  marginHorizontal: spacing(8),
                }}
              >
                <Text
                  className="text-white"
                  style={{
                    fontSize: scale(13),
                    fontWeight: "900",
                  }}
                >
                  {formatCount(performanceCount)}
                </Text>

                <Text
                  style={{
                    color: "rgba(255,255,255,0.76)",
                    fontSize: scale(7),
                    fontWeight: "600",
                  }}
                >
                  POSTS
                </Text>
              </View>

            </View>

          </View>

          {/* BOTTOM DETAILS + PARTICIPATION BUTTON */}

          <View
            style={{
              marginTop: spacing(8),
              gap: spacing(9),
            }}
          >

            {/* PARTICIPATION + HAMBURGER */}

            <View
              className="w-full flex-row items-center"
              style={{
                // gap: spacing(9),
              }}
            >

              {/* FULL AVAILABLE WIDTH */}

              <TouchableOpacity
                activeOpacity={0.85}
                onPress={() => {
                  setOpenParticipationModal(true)
                  setMenuOpen(false)
                }}
                className="flex-1 flex-row items-center p-4 justify-center"
                style={{
                  // height: scale(38),
                  borderRadius: scale(18),
                  shadowColor: "#000",
                  shadowOpacity: 0.3,
                  shadowRadius: 5,
                  shadowOffset: {
                    width: 0,
                    height: 2,
                  },
                  elevation: 4,
                }}
              >
                 <LinearGradient
                    colors={[
                      "#FFF1A5",
                      "#F4C542",
                      "#DDA21C",
                    ]}
                    start={{
                      x: 0,
                      y: 0,
                    }}
                    end={{
                      x: 1,
                      y: 1,
                    }}
                    style={{
                      position: "absolute",
                      top: 0,
                      bottom: 0,
                      left: 0,
                      right: 0,
                      borderRadius: scale(18),
                    }}
                  />

                <Text
                  style={{
                    color: "#171717",
                    fontSize: scale(12),
                    fontWeight: "800",
                    letterSpacing : 0.8
                    // marginLeft: spacing(6),
                  }}
                >
                  MY  PARTICIPATION
                </Text>

              </TouchableOpacity>

            </View>

          </View>

        </View>

        {/* HAMBURGER + DROPDOWN WRAPPER */}

        <View
          className="absolute top-6 z-50"
          style={{
            // top: 0,
            right: spacing(16),
            alignItems: "flex-end",
            overflow: "visible",
          }}
        >
          {/* HAMBURGER BUTTON — POSITION AND STYLE UNCHANGED */}

          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setMenuOpen(!menuOpen)
              setOpenStagesMenu(false)
            }}
            className="items-center justify-center"
            style={{
              width: scale(38),
              height: scale(38),
              borderRadius: scale(10),
              backgroundColor: "rgba(5,8,13,0.96)",
              borderWidth: 1,
              borderColor: menuOpen
                ? "rgba(231,203,131,0.85)"
                : "rgba(255,255,255,0.32)",
            }}
          >
            <Feather
              name={menuOpen ? "x" : "menu"}
              size={scale(19)}
              color="#F1D58F"
            />
          </TouchableOpacity>

          {/* MENU DROPDOWN */}

          <AnimatePresence>
            {menuOpen && (
              <MotiView
                from={{
                  opacity: 0,
                  translateY: -8,
                  scale: 0.97,
                }}
                animate={{
                  opacity: 1,
                  translateY: 0,
                  scale: 1,
                }}
                exit={{
                  opacity: 0,
                  translateY: -8,
                  scale: 0.97,
                }}
                transition={{
                  type: "timing",
                  duration: 180,
                }}
                className="overflow-hidden"
                style={{
                  position: "absolute",
                  // top: scale(44),
                  right: 0,
                  top: -scale(10),
                  right: spacing(48),
                  // width: width - spacing(52),
                  // Expands left from the existing hamburger position.
                  width: width - spacing(70),
                  borderRadius: scale(18),
                  backgroundColor: "rgba(0,0,0,0.88)",
                  borderWidth: 1,
                  // borderColor: "rgba(231,203,131,0.28)",
                  paddingHorizontal: spacing(7),
                  paddingVertical: spacing(8),
                  zIndex: 9999,
                }}
              >

                <View className="flex-row flex-wrap">

                  {menuActions.map((item, index) => (
                    <TouchableOpacity
                      key={item.key}
                      activeOpacity={0.75}
                      onPress={item.onPress}
                      className="items-center justify-center"
                      style={{
                        width: "33.333%",
                        height: height/2.55,
                        paddingHorizontal: spacing(3),
                        paddingVertical: spacing(9),
                        // borderRightWidth: index % 3 !== 2 ? 1 : 0,
                        // borderBottomWidth: index < 3 ? 1 : 0,

                        // borderColor: "rgba(231,203,131,0.13)",
                      }}
                    >

                      {/* ICON TILE */}

                      <View
                        className="items-center justify-center"
                        style={{
                          width: scale(35),
                          height: scale(35),
                          borderRadius: scale(15),
                          // backgroundColor: "rgba(217,188,119,0.09)",
                          // borderWidth: 1,
                          // borderColor: "rgba(217,188,119,0.22)",
                          marginBottom: spacing(7),
                        }}
                      >
                        {item.icon}
                      </View>

                      {/* ACTION LABEL */}

                      <Text
                        numberOfLines={1}
                        adjustsFontSizeToFit
                        className="text-white text-center font-semibold"
                        style={{
                          fontSize: scale(9),
                          letterSpacing: 0.1,
                        }}
                      >
                        {item.label}
                      </Text>

                    </TouchableOpacity>
                  ))}

                </View>

              </MotiView>
            )}
          </AnimatePresence>
        </View>

      </View>

    </MotiView>
  )
}
