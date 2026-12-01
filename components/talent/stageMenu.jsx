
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
} from '../../utilities/TypeData'
import { useGlobalContext } from '../../context/GlobalProvider'
import { formatCount, talentAvatar } from '../../helper'
import TalentIconSelector from '../common/talentIconSelector'
import CountryFlag from '../common/CountryFlag'
import { LinearGradient } from 'expo-linear-gradient'

const talentStages = [
  { id: "1", name: "Singing", icon: "🎤" },
  { id: "2", name: "Dancing", icon: "💃" },
  { id: "3", name: "Fitness", icon: "🏋️" },
  { id: "4", name: "Magic", icon: "🪄" },
  { id: "5", name: "Sport", icon: "⚽" },
  { id: "6", name: "Melody", icon: "🎹" },
  { id: "7", name: "Art", icon: "🎨" },
  { id: "8", name: "Comedy", icon: "😂" },
];

export default function StageMenu({
  height,
  width,
  setParticipationType,
  isFavourite,
  handleRefresh,
  stage,
  // setstage,
  globalRefresh,
  edition,
  isRefreshing,
  setNewChallenge,
  stageName,
  setStageName,
  setShowIntroduction ,
  showResult , setShowResult
}) {
  const {openShare , scale , spacing} = useGlobalContext()
  const [menuOpen, setMenuOpen] = useState(false)
  const [openStagesMenu, setOpenStagesMenu] = useState(false);
  const [selected, setSelected] = useState("stage");

  const region = countries.find(
    c => c.code === stage.region
  )

  /* ---------------- RESPONSIVE SIZES ---------------- */
  const ICON_BOX = height * 0.25
  const ICON_SIZE = height * 0.15
  const TOGGLE_HEIGHT = height * 0.25
  const TITLE_SIZE = height * 0.11
  const SUB_SIZE = height * 0.075
  const LABEL_SIZE = height * 0.09
  const EMOJI_SIZE = height * 0.17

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
      }}
    >

      

      {/* MAIN CONTAINER */}
      <View
        style={{
          flex: 1,
        }}
        className=" justify-center bor der-t bor der-white/30 items-start bg -[black]"
      >



          {/* <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(0,0,0,0.05)",
              "rgba(0,0,0,0.35)",
              "rgba(0,0,0,0.35)",
              "rgba(0,0,0,0.05)",
              // "rgba(0,0,0,0.35)",
              // "rgba(0,0,0,0.25)",
              // "rgba(0,0,0,0.15)",
              // "rgba(0,0,0,0.05)",
            ]}
            locations={[0, 0.25, 0.65, 1]}
            start={{ x: 1, y: 0 }}
            end={{ x: 0, y: 0 }}
            style={{
              position: "absolute",
              top: 0,
              // right: 0,
              // left:0,
              width: width * 1,
              height: height,
              // zIndex: 10,
            }}
          /> */}

        {/* ================= TOP ROW ================= */}

         

        {/* ================= INFO ROW ================= */}

        <View
          style={{
            paddingVertical : spacing(16),
            // paddingHorizontal: spacing(16),
          }}
          className="flex-row  flex-1 mb-4 items-center justify-center"
        >



          {/* left side */}
          <View className="flex-col  w-[25%] flex-1 items-center flex- 1 justify-between">
                  
                  <View
                    className = "flex-col flex-1 gap-4 items-center justify-start ">
                       <Text
                          style={{
                            color: "#fff",
                            fontSize: scale(11),
                            fontWeight: "600",
                          }}
                        >
                          {stage.talentType.toUpperCase() || "Talent type"}
                        </Text>
                        <View
                        className = "bg-black p-3 rounded-full" >
                            <TalentIconSelector code={stage.talentType} size={scale(38)} />
                        </View>
                       
                  </View>

                  <TouchableOpacity
                      activeOpacity={0.9}
                      onPress={() =>{
                        setMenuOpen(!menuOpen)
                        setOpenStagesMenu(false)
                      }
                      }
                      style={{
                        width: width/8,
                        // height: ICON_BOX,
                        borderRadius: 8,
                        borderColor:
                        !menuOpen?  "rgba(212,175,55,0.52)" : "rgba(212,175,55,0.92)",
                      }}
                      className=" items-center py-1 justify-center border border-white /20   "
                    >
                      
                      <View
                          style={{
                            width: width/10,
                            height: 1.5,
                            // backgroundColor: "#FFF",
                            marginVertical: 3,
                            borderRadius: 999,
                            backgroundColor:
                            !menuOpen?  "rgba(212,175,55,0.52)" : "rgba(212,175,55,0.92)",
                          }}
                          className="b g-[#c0c0c0]"
                        />

                        <View
                          style={{
                            width: width/10,
                            height: 1.5,
                            // backgroundColor: "#FFF",
                            marginVertical: 3,
                            borderRadius: 999,
                            backgroundColor:
                            !menuOpen?  "rgba(212,175,55,0.52)" : "rgba(212,175,55,0.92)",
                          }}
                          className="b g-[#c0c0c0]"
                        />

                        <View
                          style={{
                            width: width/10,
                            height: 1.5,
                            // backgroundColor: "#FFF",
                            marginVertical: 3,
                            borderRadius: 999,
                            backgroundColor:
                            !menuOpen?  "rgba(212,175,55,0.52)" : "rgba(212,175,55,0.92)",
                          }}
                          className="bg-[#c0c0c0]"
                        />
                  </TouchableOpacity>

          </View>



          {/* STAGE */}
           <View
           style= {{
            //  height : scale(90)
           }}
            className="h-full flex-col items-center w-[50%]  mb- 2 justify-between gap -4"
            >
               <View
                      className = "items-center mb-3 rounded-3xl   w-full justify-center ">
                          <Text
                            style={{
                              fontSize: scale(13),
                              fontWeight : "700",
                              letterSpacing : 0.8
                            }}
                            className="text-[white] font- bebas track ing-wide"
                          >
                            {stage.name} 
                          </Text>
                        
              </View>


              <View
                  style = {{
                    // marginTop : spacing(8),
                  }}
                    className = "   w-full mb-4  flex-row justify-center   "
                      >
                    {[
                          {
                            label: "CONTESTANTS",
                            value: stage.contestants.length,
                            icon: "play-box-multiple-outline",
                          },
                          {
                            label: "ROUND",
                            value: 1,
                            icon: "account-group-outline",
                          },
                         
                        ].map((stat,index) => (
                          <View 
                          className = " flex-row flex-1 justify-center  between"
                          key={stat.label}>
                           <View
                           // key={stat.label}
                           className="flex-row flex-1 items-center gap-2 justify-center">
                          
          
                            <View
                              style={{
                                flexDirection: "row",
                                alignItems: "center",
                                gap: 4,
                            
                              }}
                              
                            >
                              <View
                                style={{
                                  // width: 29,
                                  // height: 29,
                                  borderRadius: 10,
                                  alignItems: "center",
                                  justifyContent: "center",
                                  backgroundColor: "rgba(232, 185, 90, 0.10)",
                                  borderWidth: 1,
                                  borderColor: "rgba(232, 185, 90, 0.14)",
                                }}
                              >
                               <Text
                                  numberOfLines={1}
                                  style={{
                                    color: "#F4F4F2",
                                    fontSize: scale(9),
                                    // lineHeight: spacing(16),
                                    fontWeight: "500",
                                    // letterSpacing: scale(0.25),
                                  }}  >
                                      {stat.label}
                                </Text>
                              </View>
                          
                              <Text
                                numberOfLines={1}
                                adjustsFontSizeToFit
                                minimumFontScale={0.8}
                                style={{
                                  flexShrink: 1,
                                  color: "white",
                                  fontSize: scale(9),
                                  fontWeight: "700",
                                  letterSpacing: -0.3,
                                  fontVariant: ["tabular-nums"],
                                }}
                              >
                                {formatCount(stat.value)}
                              </Text>
                            </View>
                          </View>
                    
                          </View>
                        ))}
              </View>
                  
              <View
                  className="flex-row flex-1  round ed-t-full "
                  style={{
                    // gap: spacing(6),
                      // height :height/1.9,
                      width : "100%",
                      // borderRadius: spacing(20)
                  }}  >
                    <Image
                        source={{ uri:  talentAvatar[stage.talentType.toLowerCase()]?.publicUrl}}
                        resizeMode="streatch"
                        style={{
                          // height : "50%",
                          // width : "50%"
                          // borderRadius : spacing(20)
                        }}
                        className="flex-1 opacity-70 rounde d-t-full"
                    />  
              </View>

              

              <AnimatePresence>

                  {menuOpen && (

                    <MotiView
                      from={{
                        opacity: 0,
                        translateY: -10,
                        scale: 0.96,
                      }}
                      animate={{
                        opacity: 1,
                        translateY: 0,
                        scale: 1,
                      }}
                      exit={{
                        opacity: 0,
                        translateY: -10,
                        scale: 0.96,
                      }}
                      transition={{
                        type: "timing",
                        duration: 180,
                      }}
                      style={{
                        position: "absolute",
                        bottom: ICON_BOX ,
                        // right: 0,
                        width: width * 0.52,
                        zIndex: 999,
                      }}
                      className="
                        rounded-xl
                        overflow-hidden
                        bor  der
                        bor der-gold/20
                        bg-[#111114]
                      "
                    >

                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setMenuOpen(false)
                          handleRefresh()
                        }}
                        className="
                          flex-row
                          items-center
                          px-4
                          py-4
                          border-b
                          border-white/5
                          
                        " >

                        {isRefreshing ? (
                          <ActivityIndicator
                            size="small"
                            color="white"
                          />
                        ) : (
                          <AntDesign
                            name="reload"
                            size={ICON_SIZE * 0.9}
                            color="#d4d4d8"
                          />
                        )}

                        <Text
                          style={{
                            fontSize: LABEL_SIZE,
                          }}
                          className="
                            text-white
                            ml-3
                            font-semibold
                          "
                        >
                          Refresh Stage
                        </Text>

                      </TouchableOpacity>


                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setMenuOpen(false)
                          !isFavourite
                            ? setParticipationType("addFavourite")
                            : setParticipationType("removeFavourite")
                        }}
                        className="
                          flex-row
                          items-center
                          px-4
                          py-4
                          border-b
                          border-white/5
                        "
                      >

                        <MaterialCommunityIcons
                          name={
                            isFavourite
                              ? "heart"
                              : "heart-outline"
                          }
                          size={ICON_SIZE * 0.9}
                          color={
                            isFavourite
                              ? "#ff4d4d"
                              : "#d4d4d8"
                          }
                        />

                        <Text
                          style={{
                            fontSize: LABEL_SIZE,
                          }}
                          className="
                            text-white
                            ml-3
                            font-semibold
                          "
                        >
                          {
                            isFavourite
                              ? "Remove Favorite"
                              : "Add Favorite"
                          }
                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => openShare({
                          category:"competition",
                          type: 'shared_competition',
                          _id:stage._id,
                          name:   stage.name,
                          region: stage.region,
                          talent: stage.name,
                          // ownerId: arena.owner_id,
                          // postId : item._id
                        })}
                        className="
                          flex-row
                          items-center
                          px-4
                          py-4
                          border-b
                          border-white/5
                        "
                      >

                        <MaterialCommunityIcons
                          name={
                            isFavourite
                              ? "share"
                              : "share-outline"
                          }
                          size={ICON_SIZE * 1.1}
                          color="gold"
                        />

                        <Text
                          style={{
                            fontSize: LABEL_SIZE,
                          }}
                          className="
                            text-white
                            ml-3
                            font-semibold
                          "
                        >
                          Share
                        </Text>

                      </TouchableOpacity>

                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setMenuOpen(false)
                          setParticipationType("help")
                        }}
                        className="
                          flex-row
                          items-center
                          px-4
                          py-4
                          border-b
                          border-white/5
                        "
                      >

                        <MaterialCommunityIcons
                          name="help-circle-outline"
                          size={ICON_SIZE * 0.9}
                          color="#d4d4d8"
                        />

                        <Text
                          style={{
                            fontSize: LABEL_SIZE,
                          }}
                          className="
                            text-white
                            ml-3
                            font-semibold
                          "
                        >
                          Help
                        </Text>

                      </TouchableOpacity>


                      <TouchableOpacity
                        activeOpacity={0.9}
                        onPress={() => {
                          setMenuOpen(false)

                          !globalRefresh &&
                            router.back()
                        }}
                        className="
                          flex-row
                          items-center
                          px-4
                          py-4
                        "
                      >
                        <AntDesign
                          name="close"
                          size={ICON_SIZE * 0.9}
                          color="#d4d4d8"
                        />
                        <Text
                          style={{
                            fontSize: LABEL_SIZE,
                          }}
                          className="
                            text-white
                            ml-3
                            font-semibold
                          "
                        >
                          Close
                        </Text>
                      </TouchableOpacity>
                    </MotiView>
                  )}

                  </AnimatePresence>

          </View>



          {/* left side INFO */}
          <View className="flex-col w-[25%] items-center flex- 1 justify-start">
                       
                          <View
                          className = "flex-col flex-1 gap-6 mt -1 items-center justify-start">
                              <Text
                                style={{
                                  color: "#fff",
                                  fontSize: scale(11),
                                  fontWeight: "600",
                                  letterSpacing : 2.8
                                }}
                              >
                                {stage.region || "US"}
                              </Text>
                              <CountryFlag code={stage.region} size={scale(42)} />
                             
                          </View>
                   


          </View>

          {/* REGION */}
          {/* <View 
           style= {{
            height : scale(90)
          }}
          className="absolute top-2 right-4 items-center  justify-end">

                <TouchableOpacity
                    // activeOpacity={0.9}
                    onPress={() => {
                      setOpenStagesMenu(!openStagesMenu)
                      setMenuOpen(false)
                    }}
                    style={{
            
                
                    }}
                    className=" items-center justify-center "
                  >
                  <View className = "p-3 bg-black mb-2 items-center justify-center rounded-full">
                      <CountryFlag code={stage.region} size={scale(35)} />
                  </View>

                  <Text
                    style={{
                      fontSize: scale(12),
                      marginTop: 2,
                      fontWeight : "600"
                    }}
                    className="text-gray-200 fon t-bebas tracking-wide"
                  >
                     {region?.code}
                  </Text>

              </TouchableOpacity>
          </View> */}

        </View>

      </View>

    </MotiView>
  )
}