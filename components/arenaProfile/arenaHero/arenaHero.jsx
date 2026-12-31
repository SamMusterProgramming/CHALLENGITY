// import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
// import { LinearGradient } from "expo-linear-gradient";
// import React, { memo, useEffect, useState } from "react";
// import { ActivityIndicator, Image, Pressable, Text, TouchableOpacity, View } from "react-native";

// import CountryFlag from "../../common/CountryFlag";
// import { useGlobalContext } from "../../../context/GlobalProvider";
// import TalentIconSelector from "../../common/talentIconSelector";
// import { talentAvatar } from "../../../helper";

// const GOLD = "#E6C66A";
// const GOLD_DARK = "#B8943D";
// const BACKGROUND = "#080909";
// const SURFACE = "#141515";
// const MUTED = "#929598";
// const BORDER = "rgba(230,198,106,0.45)";

// const formatCount = (value = 0) => {
//     const n = Number(value) || 0;
  
//     if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
//     if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  
//     return String(n);
//   };

// export const ArenaHero = memo(function ArenaHero({
//     arena,
//     isMe,
//     uploadPerformanceLoading,
//     setArenaActionModal,
//     setOpenArenaAlertModal,
//     onPressFollow,
//     onPressStar,
//     onPressOwner,
//   }) {

//     const {sharing , openShare , scale , spacing } = useGlobalContext()
//     const [coverFailed, setCoverFailed] = useState(false);
//     const [logoFailed, setLogoFailed] = useState(false);
  
//     useEffect(() => {
//       setCoverFailed(false);
//       setLogoFailed(false);
//     }, [arena?._id, arena?.profileImage]);
  
//     const followerCount =
//       arena?.followerCount ??
//       arena?.followersCount ??
//       arena?.followers?.length ??
//       0;
  
//     const starCount =
//       arena?.starCount ??
//       arena?.starsCount ??
//       arena?.stars?.length ??
//       0;
  
//     const performanceCount = arena?.posts?.length ?? 0;
  
//     return (
//       <View style={{ backgroundColor: BACKGROUND }}>
//         {/* Cinematic cover */}
//         <View style={{ height: scale(280), position: "relative" }}>
//           {!coverFailed && arena?.profileImage ? (
//             <Image
//               source={{ uri: talentAvatar[arena.talentType.toLowerCase()]?.publicUrl }}
//               onError={() => setCoverFailed(true)}
//               resizeMode="cover"
//               style={{
//                 width: "100%",
//                 height: "100%",
//                 position: "absolute",
//               }}
//             />
//           ) : (
//             <View
//               style={{
//                 flex: 1,
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "#171713",
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="stadium"
//                 size={72}
//                 color="#65552F"
//               />
//             </View>
//           )}
  
//           <LinearGradient
//             pointerEvents="none"
//             colors={[
//               "rgba(0,0,0,0.34)",
//               "rgba(0,0,0,0.04)",
//               BACKGROUND,
//             ]}
//             locations={[0, 0.43, 1]}
//             style={{
//               position: "absolute",
//               left: 0,
//               right: 0,
//               top: 0,
//               bottom: 0,
//             }}
//           />
  
  
//           <View
//             style={{
//               position: "absolute",
//               bottom: -40,
//               left: scale(15),
//               right: scale(15),
//               transform: [{ translateY: 38 }],
//               flexDirection: "row",
//             //   alignItems: "flex- end",
//             }}
//           >
//             <View
//               style={{
//                 width: scale(100),
//                 height: scale(100),
//                 borderRadius: 26,
//                 padding: 3,
//                 backgroundColor: "#181713",
//                 borderWidth: 1,
//                 borderColor: GOLD_DARK,
//                 overflow: "hidden",
//               }}
//             >
//               {!logoFailed && arena?.profileImage ? (
//                 <Image
//                   source={{ uri: arena.profileImage.publicUrl }}
//                   onError={() => setLogoFailed(true)}
//                   resizeMode="cover"
//                   style={{
//                     width: "100%",
//                     height: "100%",
//                     borderRadius: 22,
//                   }}
//                 />
//               ) : (
//                 <View
//                   style={{
//                     flex: 1,
//                     borderRadius: 22,
//                     backgroundColor: "#222019",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   <MaterialCommunityIcons
//                     name="shield-star-outline"
//                     size={42}
//                     color={GOLD}
//                   />
//                 </View>
//               )}
//             </View>
    
//             {/* arena identity  */}
//             <View
//               style={{
//                 // borderRadius: 26,
//                 // padding: 3,
//                 overflow: "hidden",
//                 // marginLeft : spacing(26)
//               }}
//               className = "items-center flex-1 justify-between"
//                   >

//                 <Text
//                   style={{
//                     color: "#F5F3ED",
//                     fontSize: scale(20),
//                     // lineHeight: scale(33),
//                     fontWeight: "900",
//                     letterSpacing: -0.6,
//                   }}
//                 >
//                   {arena?.arenaName || "Arena"}
//                 </Text>

//                 <View
//                   style={{
//                     paddingTop: 7,
//                     // height: scale(80),
//                   }}
//                   className = "flex-row flex-1 items-end"
//                   >
//                     <View
//                     className = "flex-col gap-3 items-center ">
//                         <TalentIconSelector code={arena.talentType} size={scale(42)} />
//                         <Text
//                           style={{
//                             color: "#fff",
//                             fontSize: scale(10),
//                             fontWeight: "600",
//                           }}
//                         >
//                           {arena.talentType.toUpperCase() || "Talent type"}
//                         </Text>
//                     </View>
//                     <View
//                     className="justify-center h-full items-center">
//                       <View
//                       className ="mx-6 h-2 w-2 bg-[#c0c0c0] rounded-full "
//                         />
//                     </View>
//                     <View
//                     className = "flex-col gap-3 ml-3 items-center">
                        
//                         <CountryFlag code={arena.region} size={scale(37)} />
//                         <Text
//                           style={{
//                             color: "#fff",
//                             fontSize: scale(10),
//                             fontWeight: "600",
//                           }}
//                         >
//                           {arena.region || "US"}
//                         </Text>
//                     </View>
//                 </View>


//             </View>

//           </View>


//         </View>

//         {!isMe && (
//           <Pressable
//               onPress={() => onPressOwner?.(arena?.owner_id)}
//               style={{
//                 flex: 1,
//                 borderRadius: 14,
//                 borderWidth: 1,
//                 // borderColor: "rgba(232,185,90,0.25)",
//                 paddingHorizontal: scale(16),
//                 paddingVertical: scale(16),
//                 marginTop: scale(110),
//                 // justifyContent: "space-center",
//               }}
//               className = "self-center justify-center w-[92%] border-[gray]/40 "
//             >
//               <View 
//               className = "flex-1"
//               style={{ flexDirection: "row", alignItems: "center" }}>
//                 <Image
//                   source={{ uri: arena.owner.profileImage.publicUrl }}
//                   style={{
//                     width: scale(40),
//                     height: scale(40),
//                     borderRadius: 999,
//                     borderWidth: 1,
//                     borderColor: GOLD_DARK,
//                   }}
//                 />

//                 <View style={{ 
//                   // flex: 1,
//                    marginLeft: scale(9) 
//                    }}>
//                   <Text
//                     numberOfLines={1}
//                     style={{
//                       color: "#F4F0E8",
//                       fontSize: scale(12),
//                       fontWeight: "700",
//                     }}
//                   >
//                     {arena?.owner?.fullname || "Arena Creator"}
//                   </Text>

//                   <View style={{ flexDirection: "row", alignItems: "center", marginTop: spacing(12) }}>
//                     <MaterialCommunityIcons
//                       name="map-marker-outline"
//                       size={scale(12)}
//                       color={GOLD}
//                     />
//                     <Text
//                       numberOfLines={1}
//                       style={{
//                         color: "#C5BBA9",
//                         fontSize: scale(10),
//                         marginLeft: 3,
//                       }}
//                     >
//                      {arena?.owner?.city || arena?.region || "Location unavailable"}
//                     </Text>
//                   </View>
//                 </View>

//                 <View
//                   className = "absolute right-4 top-4">
//                       <MaterialCommunityIcons
//                       name="arrow-up-right"
//                       size={scale(25)}
//                       color={GOLD}
//                        />
//                 </View>

//               </View>

//               <View
//                 style={{
//                   flexDirection: "row",
//                   alignItems: "center",
//                   justifyContent: "space-between",
//                   // borderTopWidth: 1,
//                   // borderTopColor: "rgba(255,255,255,0.08)",
//                   paddingTop: scale(14),
//                 }}
//               >
//                 <Text
//                   style={{
//                     color: "#c0c0c0",
//                     fontSize: scale(10),
//                     fontWeight: "600",
//                   }}
//                 >
//                   Discover the arena creator
//                 </Text>

                
//               </View>
//           </Pressable> 
//           )}
  
//         {/* Arena identity */}
//         <View style={{ marginTop: isMe? scale(90) : scale(26), paddingHorizontal: 20 }}>

//           <View style={{ marginBottom: spacing(16) , paddingRight:scale(0) }}>

//                   <View
//                     style={{
//                       flexDirection: "row",
//                       alignItems: "center",
//                       marginBottom: spacing(10),
//                     }}  >

//                     <Ionicons
//                       name="sparkles-outline"
//                       size={14}
//                       color={GOLD}
//                     />

//                     <Text
//                       style={{
//                         marginLeft: 8,
//                         color: "#A7A8B0",
//                         fontSize: scale(10),
//                         fontWeight: "600",
//                         letterSpacing: 1.8,
//                       }}  >
//                        ABOUT
//                     </Text>
//                     <View
//                       style={{
//                         flex: 1,
//                         height: "1",
//                         // backgroundColor: "gold",
//                         marginLeft: spacing(8),
//                       }}
//                        className = "bg-[gold]/30"
//                     />

//                   </View>

//                   <Text
//                     style={{
//                       color: "#fff",
//                       fontSize: scale(13),
//                       lineHeight: scale(22),
//                     }}
//                   >
//                     {arena.biography.trim() ||
//                       "Your biography will appear here. Introduce yourself and give visitors a sense of your arena."}
//                   </Text>
//           </View>
          
//           {/* {!isMe && (
//           <Pressable
//               onPress={() => onPressOwner?.(arena?.owner_id)}
//               style={{
//                 flex: 1,
//                 borderRadius: 14,
//                 borderWidth: 1,
//                 // borderColor: "rgba(232,185,90,0.25)",
//                 paddingHorizontal: scale(16),
//                 paddingVertical: scale(16),
//                 // justifyContent: "space-center",
//               }}
//               className = "justify-center border-[gray]/40 "
//             >
//               <View 
//               className = "flex-1"
//               style={{ flexDirection: "row", alignItems: "center" }}>
//                 <Image
//                   source={{ uri: arena.owner.profileImage.publicUrl }}
//                   style={{
//                     width: scale(35),
//                     height: scale(35),
//                     borderRadius: 999,
//                     borderWidth: 1,
//                     borderColor: GOLD_DARK,
//                   }}
//                 />

//                 <View style={{ 
//                   // flex: 1,
//                    marginLeft: scale(9) 
//                    }}>
//                   <Text
//                     numberOfLines={1}
//                     style={{
//                       color: "#F4F0E8",
//                       fontSize: scale(12),
//                       fontWeight: "700",
//                     }}
//                   >
//                     {arena?.owner?.fullname || "Arena Creator"}
//                   </Text>

//                   <View style={{ flexDirection: "row", alignItems: "center", marginTop: spacing(7) }}>
//                     <MaterialCommunityIcons
//                       name="map-marker-outline"
//                       size={scale(12)}
//                       color={GOLD}
//                     />
//                     <Text
//                       numberOfLines={1}
//                       style={{
//                         color: "#C5BBA9",
//                         fontSize: scale(10),
//                         marginLeft: 3,
//                       }}
//                     >
//                      {arena?.owner?.city || arena?.region || "Location unavailable"}
//                     </Text>
//                   </View>
//                 </View>

//                 <View
//                   className = "absolute right-4 top-4">
//                       <MaterialCommunityIcons
//                       name="arrow-up-right"
//                       size={scale(25)}
//                       color={GOLD}
//                        />
//                 </View>

//               </View>

//               <View
//                 style={{
//                   flexDirection: "row",
//                   alignItems: "center",
//                   justifyContent: "space-between",
//                   // borderTopWidth: 1,
//                   // borderTopColor: "rgba(255,255,255,0.08)",
//                   paddingTop: scale(14),
//                 }}
//               >
//                 <Text
//                   style={{
//                     color: "#c0c0c0",
//                     fontSize: scale(10),
//                     fontWeight: "600",
//                   }}
//                 >
//                   Discover the arena creator
//                 </Text>

                
//               </View>
//           </Pressable> 
//           )} */}
  
//           <View>
//               <View
//                 style={{
//                   flexDirection: "row",
//                   alignItems: "center",
//                   marginTop: spacing(20),
//                 }}
//               >
//                 <Ionicons
//                   name="sparkles-outline"
//                   size={14}
//                   color={GOLD}
//                 />

//                 <Text
//                   style={{
//                     marginLeft: 8,
//                     color: "#A7A8B0",
//                     fontSize: scale(10),
//                     fontWeight: "600",
//                     letterSpacing: 1.8,
//                   }}
//                 >
//                   THE EXPERIENCE
//                 </Text>
//                 <View
//                       style={{
//                         flex: 1,
//                         height: 1,
//                         // backgroundColor: "gold",
//                         marginLeft: spacing(8),
//                       }}
//                        className = "bg-[gold]/30"
//                     />
//               </View>

//               <Text
//                 style={{
//                   color: "#fff",
//                   fontSize: scale(12),
//                   lineHeight: scale(21),
//                   marginTop: spacing(10),
//                 }}
//               >
//                 {arena.description.trim() ||
//                   "Your arena description will appear here. Describe what makes your arena worth discovering."}
//               </Text>
//           </View>

//           {/* {!!arena?.description && (
//             <Text
//               style={{
//                 color: "#A6A7A4",
//                 fontSize: scale(11),
//                 lineHeight: scale(20),
//                 marginTop: scale(4),
//               }}
//             >
//               {arena.description}
//             </Text>
//           )} */}
  
//           {/* Social actions */}
//           {!isMe && (
//             <View
//               style={{
//                 flexDirection: "row",
//                 paddingTop: spacing(26),
//                 marginBottom : spacing(4),
//                 gap: 10,
//               }}
//             >
//               <TouchableOpacity
//                 activeOpacity={0.8}
//                 onPress={onPressFollow}
//                 style={{
//                   flex: 1,
//                   minHeight: 46,
//                   borderRadius: 10,
//                   alignItems: "center",
//                   justifyContent: "center",
//                   flexDirection: "row",
//                   backgroundColor: arena?.isFollower
//                     ? "#000000"
//                     : GOLD,
//                   borderWidth: 1,
//                   borderColor: BORDER,
//                 }}
//               >
//                 <MaterialCommunityIcons
//                   name={arena?.isFollower ? "account-check" : "account-plus"}
//                   size={19}
//                   color={arena?.isFollower ? GOLD : "#17130A"}
//                 />
//                 <Text
//                   style={{
//                     marginLeft: 8,
//                     fontSize: scale(13),
//                     fontWeight: "800",
//                     color: arena?.isFollower ? GOLD : "#17130A",
//                   }}
//                 >
//                   {arena?.isFollower ? "Following" : "Follow arena"}
//                 </Text>
//               </TouchableOpacity>
  
//               <TouchableOpacity
//                 activeOpacity={0.8}
//                 onPress={onPressStar}
//                 style={{
//                   width: 54,
//                   height: 46,
//                   borderRadius: 14,
//                   borderWidth: 1,
//                   borderColor: BORDER,
//                   backgroundColor: "#00000",
//                   alignItems: "center",
//                   justifyContent: "center",
//                 }}
//               >
//                 <MaterialCommunityIcons
//                   name={arena?.isStarred ? "star" : "star-outline"}
//                   size={22}
//                   color={GOLD}
//                 />
//               </TouchableOpacity>
//             </View>
//           )}
  
//           {/* {!isMe && (
//             <TouchableOpacity
//               activeOpacity={0.8}
//               onPress={() => onPressOwner?.(arena?.owner_id)}
//               style={{
//                 marginTop: 17,
//                 flexDirection: "row",
//                 alignItems: "center",
//                 alignSelf: "flex-start",
//                 paddingVertical: 8,
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="account-circle-outline"
//                 size={18}
//                 color={GOLD}
//               />
//               <Text
//                 style={{
//                   marginLeft: 7,
//                   color: GOLD,
//                   fontSize: scale(12),
//                   fontWeight: "700",
//                 }}
//               >
//                 View owner profile
//               </Text>
//               <MaterialCommunityIcons
//                 name="chevron-right"
//                 size={18}
//                 color={GOLD}
//               />
//             </TouchableOpacity>
//           )} */}
  
//           {/* Statistics */}
//           <View
//   style={{
//     flexDirection: "row",
//     alignItems: "center",
//     marginTop: scale(18),
//     paddingVertical: scale(15),
//     paddingHorizontal: scale(8),
//     backgroundColor: "#100F0D",
//     borderRadius: scale(14),
//     borderWidth: 1,
//     borderColor: "rgba(216,184,106,0.12)",
//   }}
// >
//   {[
//     {
//       label: "PERFORMANCES",
//       value: performanceCount,
//       icon: "play-box-multiple-outline",
//     },
//     {
//       label: "FOLLOWERS",
//       value: followerCount,
//       icon: "account-group-outline",
//     },
//     {
//       label: "STARS",
//       value: starCount,
//       icon: "star-outline",
//     },
//   ].map((stat, index) => (
//     <React.Fragment key={stat.label}>
//       <View
//         style={{
//           flex: 1,
//           alignItems: "center",
//           justifyContent: "center",
//           gap: scale(7),
//         }}
//       >
//         <View
//           style={{
//             flexDirection: "row",
//             alignItems: "center",
//             gap: scale(6),
//           }}
//         >
//           <MaterialCommunityIcons
//             name={stat.icon}
//             size={scale(14)}
//             color="#C9A968"
//           />

//           <Text
//             numberOfLines={1}
//             adjustsFontSizeToFit
//             minimumFontScale={0.8}
//             style={{
//               color: "#F2E8D2",
//               fontSize: scale(18),
//               fontWeight: "700",
//               letterSpacing: -0.5,
//               fontVariant: ["tabular-nums"],
//             }}
//           >
//             {formatCount(stat.value)}
//           </Text>
//         </View>

//         <Text
//           numberOfLines={1}
//           adjustsFontSizeToFit
//           minimumFontScale={0.75}
//           style={{
//             color: "#898176",
//             fontSize: scale(8),
//             fontWeight: "600",
//             letterSpacing: 1.1,
//           }}
//         >
//           {stat.label}
//         </Text>
//       </View>

//       {index !== 2 && (
//         <View
//           style={{
//             width: 1,
//             height: scale(31),
//             backgroundColor: "rgba(216,184,106,0.16)",
//           }}
//         />
//       )}
//     </React.Fragment>
//   ))}
// </View>

//           {isMe && (
//             <TouchableOpacity
//                     activeOpacity={0.86}
//                     disabled={uploadPerformanceLoading}
//                     onPress={() => {
//                         setArenaActionModal("create_performance");
//                         setOpenArenaAlertModal(true);
//                     }}
//                     style={{
//                         borderRadius: scale(18),
//                         backgroundColor: uploadPerformanceLoading
//                         ? "#9A7620"
//                         : "#E9B908",
//                         justifyContent: "center",
//                         alignItems: "center",
//                         flexDirection: "row",
//                         marginTop: scale(24)
//                     }}
//                     className="w-[100%] self-center py-4 p x-8"
//                     >


//                     <LinearGradient
//                         colors={[
//                           "#FFF1A5",
//                           "#F4C542",
//                           "#DDA21C",
//                         ]}
//                         start={{
//                           x: 0,
//                           y: 0,
//                         }}
//                         end={{
//                           x: 1,
//                           y: 1,
//                         }}
//                         style={{
//                           position: "absolute",
//                           top: 0,
//                           bottom: 0,
//                           left: 0,
//                           right: 0,
//                           borderRadius: scale(18),
//                         }}
//                       />
//                     {uploadPerformanceLoading ? (
//                         <>
//                         <ActivityIndicator
//                             size="small"
//                             color="#111"
//                         />
                    
//                         <Text
//                             style={{
//                             marginLeft: 8,
//                             color: "#111",
//                             fontSize: 13,
//                             fontWeight: "900",
//                             letterSpacing: 0.2,
//                             }}
//                         >
//                             UPLOADING...
//                         </Text>
//                         </>
//                     ) : (
//                         <>
                       
                    
//                         <Text
//                             style={{
//                             marginLeft: 7,
//                             color: "#111",
//                             fontSize: scale(12),
//                             fontWeight: "800",
//                             letterSpacing: 0.8,
//                             }}
//                             className = "uppercase"
//                         >
//                             Add  Performance
//                         </Text>
//                         </>
//                     )}
//                 </TouchableOpacity>
//                 )}

//         </View>

//         <View
//             style={{
//               flex: 1,
//               height: 1,
//               // backgroundColor: "gold",
//               marginTop: spacing(26),
//               marginHorizontal:spacing(16)
//             }}
//             className = "bg-[gold]/30"
//           />

            
//       </View>
//     );
//   });


import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { memo, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import TalentIcon from "../../custom/TalentIcon";
import CountryFlag from "../../common/CountryFlag";
import { useGlobalContext } from "../../../context/GlobalProvider";
import TalentIconSelector from "../../common/talentIconSelector";
import { talentAvatar } from "../../../helper";

const GOLD = "#E6C66A";
const GOLD_DARK = "#B8943D";
const BACKGROUND = "#080909";
const SURFACE = "#141515";
const MUTED = "#929598";
const BORDER = "rgba(230,198,106,0.45)";

const formatCount = (value = 0) => {
  const n = Number(value) || 0;

  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;

  return String(n);
};

export const ArenaHero = memo(function ArenaHero({
  arena,
  isMe,
  uploadPerformanceLoading,
  setArenaActionModal,
  setOpenArenaAlertModal,
  onPressFollow,
  onPressStar,
  onPressOwner,
}) {
  const { sharing, openShare, scale, spacing } = useGlobalContext();
  const [coverFailed, setCoverFailed] = useState(false);
  const [logoFailed, setLogoFailed] = useState(false);

  useEffect(() => {
    setCoverFailed(false);
    setLogoFailed(false);
  }, [arena?._id, arena?.profileImage]);

  const followerCount =
    arena?.followerCount ??
    arena?.followersCount ??
    arena?.followers?.length ??
    0;

  const starCount =
    arena?.starCount ??
    arena?.starsCount ??
    arena?.stars?.length ??
    0;

  const performanceCount = arena?.posts?.length ?? 0;

  return (
    <View style={{ backgroundColor: BACKGROUND }}>
      {/* CINEMATIC COVER */}
      <View
        style={{
          height: scale(265),
          position: "relative",
          backgroundColor: "#11110F",
        }}
      >
        {!coverFailed && arena?.profileImage ? (
          <Image
            source={{
              uri: talentAvatar[arena.talentType.toLowerCase()]?.publicUrl,
            }}
            onError={() => setCoverFailed(true)}
            resizeMode="cover"
            style={{
              width: "100%",
              height: "100%",
              position: "absolute",
            }}
          />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: "#171713",
            }}
          >
            <MaterialCommunityIcons
              name="stadium"
              size={72}
              color="#65552F"
            />
          </View>
        )}

        <LinearGradient
          pointerEvents="none"
          colors={[
            "rgba(0,0,0,0.18)",
            "rgba(0,0,0,0.08)",
            "rgba(8,9,9,0.72)",
            BACKGROUND,
          ]}
          locations={[0, 0.35, 0.72, 1]}
          style={{
            position: "absolute",
            left: 0,
            right: 0,
            top: 0,
            bottom: 0,
          }}
        />

        {/* ARENA IDENTITY */}
        <View
          style={{
            position: "absolute",
            left: scale(20),
            right: scale(20),
            bottom: scale(-37),
            flexDirection: "row",
            alignItems: "flex-end",
          }}
        >
          <View
            style={{
              width: scale(100),
              height: scale(111),
              borderRadius: scale(23),
              padding: 2,
              backgroundColor: "#171611",
              borderWidth: 1,
              borderColor: "rgba(230,198,106,0.65)",
              overflow: "hidden",
            }}
          >
            {!logoFailed && arena?.profileImage ? (
              <Image
                source={{ uri: arena.profileImage.publicUrl }}
                onError={() => setLogoFailed(true)}
                resizeMode="cover"
                style={{
                  width: "100%",
                  height: "100%",
                  borderRadius: scale(20),
                }}
              />
            ) : (
              <View
                style={{
                  flex: 1,
                  borderRadius: scale(20),
                  backgroundColor: "#222019",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <MaterialCommunityIcons
                  name="shield-star-outline"
                  size={38}
                  color={GOLD}
                />
              </View>
            )}
          </View>

          <View
              style={{
                // borderRadius: 26,
                // padding: 3,
                overflow: "hidden",
                // marginLeft : spacing(26)
              }}
              className = "items-center flex-1 justify-between"
                  >

                <Text
                  style={{
                    color: "#F5F3ED",
                    fontSize: scale(20),
                    // lineHeight: scale(33),
                    fontWeight: "900",
                    letterSpacing: -0.6,
                  }}
                >
                  {arena?.arenaName || "Arena"}
                </Text>

                <View
                  style={{
                    paddingTop: 7,
                    // height: scale(80),
                  }}
                  className = "flex-row flex-1 items-end"
                  >
                    <View
                    className = "flex-col gap-3 items-center ">
                        <TalentIconSelector code={arena.talentType} size={scale(42)} />
                        <Text
                          style={{
                            color: "#fff",
                            fontSize: scale(10),
                            fontWeight: "600",
                          }}
                        >
                          {arena.talentType.toUpperCase() || "Talent type"}
                        </Text>
                    </View>
                    <View
                    className="justify-center h-full items-center">
                      <View
                      className ="mx-6 h-2 w-2 bg-[#c0c0c0] rounded-full "
                        />
                    </View>
                    <View
                    className = "flex-col gap-3 ml-3 items-center">
                        
                        <CountryFlag code={arena.region} size={scale(37)} />
                        <Text
                          style={{
                            color: "#fff",
                            fontSize: scale(10),
                            fontWeight: "600",
                          }}
                        >
                          {arena.region || "US"}
                        </Text>
                    </View>
                </View>


            </View>
          
        </View>
      </View>

      {/* CONTENT */}
      <View
        style={{
          marginTop: scale(71),
          paddingHorizontal: scale(20),
        }}
      >
        {/* ARENA CREATOR */}
        {!isMe && (
          <Pressable
            onPress={() => onPressOwner?.(arena?.owner_id)}
            style={{
              flexDirection: "row",
              alignItems: "center",
              paddingVertical: scale(13),
              paddingHorizontal: scale(13),
              backgroundColor: "#111210",
              borderRadius: scale(15),
              borderWidth: 1,
              borderColor: "rgba(230,198,106,0.12)",
              marginBottom: scale(27),
            }}
          >
            <Image
              source={{ uri: arena.owner.profileImage.publicUrl }}
              style={{
                width: scale(43),
                height: scale(43),
                borderRadius: 999,
                borderWidth: 1,
                borderColor: "rgba(230,198,106,0.55)",
              }}
            />

            <View
              style={{
                flex: 1,
                marginLeft: scale(11),
              }}
            >
              <Text
                style={{
                  color: "#8F897D",
                  fontSize: scale(8),
                  fontWeight: "700",
                  letterSpacing: 1.4,
                  marginBottom: scale(4),
                }}
              >
                CREATED BY
              </Text>

              <Text
                numberOfLines={1}
                style={{
                  color: "#F2EDE2",
                  fontSize: scale(12),
                  fontWeight: "700",
                }}
              >
                {arena?.owner?.fullname || "Arena Creator"}
              </Text>

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginTop: scale(5),
                }}
              >
                <MaterialCommunityIcons
                  name="map-marker-outline"
                  size={scale(11)}
                  color={GOLD}
                />
                <Text
                  numberOfLines={1}
                  style={{
                    color: "#9D9689",
                    fontSize: scale(10),
                    marginLeft: 4,
                  }}
                >
                  {arena?.owner?.city || arena?.region || "Location unavailable"}
                </Text>
              </View>
            </View>

            <MaterialCommunityIcons
              name="arrow-up-right"
              size={scale(20)}
              color="#B99B58"
            />
          </Pressable>
        )}

        {/* ABOUT */}
        <View style={{ marginBottom: scale(25) }}>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginBottom: scale(12),
            }}
          >
            <Ionicons
              name="sparkles-outline"
              size={scale(14)}
              color={GOLD}
            />
            <Text
              style={{
                marginLeft: scale(8),
                color: "#C6B994",
                fontSize: scale(9),
                fontWeight: "700",
                letterSpacing: 1.8,
              }}
            >
              ABOUT
            </Text>
            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: "rgba(230,198,106,0.16)",
                marginLeft: scale(12),
              }}
            />
          </View>

          <Text
            style={{
              color: "#D0CDC5",
              fontSize: scale(12),
              lineHeight: scale(21),
              letterSpacing: 0.1,
            }}
          >
            {arena.biography.trim() ||
              "Your biography will appear here. Introduce yourself and give visitors a sense of your arena."}
          </Text>
        </View>

        {/* EXPERIENCE */}
        <View>
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              marginTop: scale(5),
            }}
          >
            <Ionicons
              name="sparkles-outline"
              size={scale(14)}
              color={GOLD}
            />

            <Text
              style={{
                marginLeft: scale(8),
                color: "#C6B994",
                fontSize: scale(9),
                fontWeight: "700",
                letterSpacing: 1.8,
              }}
            >
              THE EXPERIENCE
            </Text>

            <View
              style={{
                flex: 1,
                height: 1,
                backgroundColor: "rgba(230,198,106,0.16)",
                marginLeft: scale(12),
              }}
            />
          </View>

          <Text
            style={{
              color: "#BDBAB1",
              fontSize: scale(12),
              lineHeight: scale(21),
              marginTop: scale(12),
              letterSpacing: 0.1,
            }}
          >
            {arena.description.trim() ||
              "Your arena description will appear here. Describe what makes your arena worth discovering."}
          </Text>
        </View>

        {/* SOCIAL ACTIONS */}
        {!isMe && (
          <View
            style={{
              flexDirection: "row",
              paddingTop: scale(25),
              marginBottom: scale(4),
              gap: scale(10),
            }}
          >
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onPressFollow}
              style={{
                flex: 1,
                height: scale(47),
                borderRadius: scale(13),
                alignItems: "center",
                justifyContent: "center",
                flexDirection: "row",
                backgroundColor: arena?.isFollower
                  ? "#141411"
                  : "#DCC17C",
                borderWidth: 1,
                borderColor: "rgba(230,198,106,0.38)",
              }}
            >
              <MaterialCommunityIcons
                name={arena?.isFollower ? "account-check-outline" : "account-plus-outline"}
                size={scale(18)}
                color={arena?.isFollower ? GOLD : "#17140D"}
              />
              <Text
                style={{
                  marginLeft: scale(8),
                  fontSize: scale(12),
                  fontWeight: "700",
                  letterSpacing: 0.2,
                  color: arena?.isFollower ? GOLD : "#17140D",
                }}
              >
                {arena?.isFollower ? "Following" : "Follow arena"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              activeOpacity={0.8}
              onPress={onPressStar}
              style={{
                width: scale(49),
                height: scale(47),
                borderRadius: scale(13),
                borderWidth: 1,
                borderColor: "rgba(230,198,106,0.32)",
                backgroundColor: "#141411",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MaterialCommunityIcons
                name={arena?.isStarred ? "star" : "star-outline"}
                size={scale(21)}
                color={GOLD}
              />
            </TouchableOpacity>
          </View>
        )}

        {/* STATISTICS */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginTop: scale(24),
            paddingVertical: scale(16),
            paddingHorizontal: scale(5),
            backgroundColor: "#11110F",
            borderRadius: scale(15),
            borderWidth: 1,
            borderColor: "rgba(230,198,106,0.12)",
          }}
        >
          {[
            {
              label: "PERFORMANCES",
              value: performanceCount,
              icon: "play-box-multiple-outline",
            },
            {
              label: "FOLLOWERS",
              value: followerCount,
              icon: "account-group-outline",
            },
            {
              label: "STARS",
              value: starCount,
              icon: "star-outline",
            },
          ].map((stat, index) => (
            <React.Fragment key={stat.label}>
              <View
                style={{
                  flex: 1,
                  alignItems: "center",
                  justifyContent: "center",
                  gap: scale(7),
                }}
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: scale(6),
                  }}
                >
                  <MaterialCommunityIcons
                    name={stat.icon}
                    size={scale(14)}
                    color="#C9A968"
                  />

                  <Text
                    numberOfLines={1}
                    adjustsFontSizeToFit
                    minimumFontScale={0.8}
                    style={{
                      color: "#F2E8D2",
                      fontSize: scale(18),
                      fontWeight: "700",
                      letterSpacing: -0.5,
                      fontVariant: ["tabular-nums"],
                    }}
                  >
                    {formatCount(stat.value)}
                  </Text>
                </View>

                <Text
                  numberOfLines={1}
                  adjustsFontSizeToFit
                  minimumFontScale={0.75}
                  style={{
                    color: "#898176",
                    fontSize: scale(8),
                    fontWeight: "600",
                    letterSpacing: 1.1,
                  }}
                >
                  {stat.label}
                </Text>
              </View>

              {index !== 2 && (
                <View
                  style={{
                    width: 1,
                    height: scale(31),
                    backgroundColor: "rgba(230,198,106,0.16)",
                  }}
                />
              )}
            </React.Fragment>
          ))}
        </View>

        {/* ADD PERFORMANCE */}
        {isMe && (
          <TouchableOpacity
            activeOpacity={0.86}
            disabled={uploadPerformanceLoading}
            onPress={() => {
              setArenaActionModal("create_performance");
              setOpenArenaAlertModal(true);
            }}
            style={{
              height: scale(53),
              borderRadius: scale(14),
              backgroundColor: uploadPerformanceLoading
                ? "#9A7620"
                : "#D8B86A",
              justifyContent: "center",
              alignItems: "center",
              flexDirection: "row",
              marginTop: scale(23),
              overflow: "hidden",
            }}
          >
            <LinearGradient
              colors={[
                "#F1D996",
                "#D8B86A",
                "#B8943D",
              ]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
              }}
            />

            {uploadPerformanceLoading ? (
              <>
                <ActivityIndicator size="small" color="#17140D" />
                <Text
                  style={{
                    marginLeft: scale(9),
                    color: "#17140D",
                    fontSize: scale(11),
                    fontWeight: "800",
                    letterSpacing: 1,
                  }}
                >
                  UPLOADING...
                </Text>
              </>
            ) : (
              <>
                <MaterialCommunityIcons
                  name="plus"
                  size={scale(19)}
                  color="#17140D"
                />
                <Text
                  style={{
                    marginLeft: scale(7),
                    color: "#17140D",
                    fontSize: scale(11),
                    fontWeight: "800",
                    letterSpacing: 0.8,
                  }}
                >
                  ADD PERFORMANCE
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </View>

      <View
        style={{
          height: 1,
          marginTop: spacing(26),
          marginHorizontal: spacing(16),
          backgroundColor: "rgba(230,198,106,0.22)",
        }}
      />
    </View>
  );
});
