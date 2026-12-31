

// import React from "react";
// import {
//   View,
//   Text,
//   Image,
//   TouchableOpacity,
// } from "react-native";
// import { LinearGradient } from "expo-linear-gradient";
// import { MaterialCommunityIcons } from "@expo/vector-icons";

// import { useGlobalContext } from "../../../context/GlobalProvider";
// import { formatCount } from "../../../helper";

// import RisingStarIcon from "../../svgIcons/RisingStarIcon";
// import CountryFlag from "../../common/CountryFlag";
// import TalentIconSelector from "../../common/talentIconSelector";

// export default function FeaturedCard({
//   entry,
//   setSelectedPost,
//   onPress,
//   width,
//   height,
// }) {
//   const { scale, spacing } = useGlobalContext();

//   const arena = entry?.arena || {};

//   const isLocalSpotlight = !!entry?.localSpotlight?.spotlight;
//   const isRegionalSpotlight = !!entry?.regionalSpotlight?.spotlight;
//   const isGlobalSpotlight = !!entry?.globalSpotlight?.spotlight;

//   const isSpotlight =
//     isLocalSpotlight ||
//     isRegionalSpotlight ||
//     isGlobalSpotlight;

//   const spotlightTypes = [
//     isLocalSpotlight && "LOCAL",
//     isRegionalSpotlight && "REGIONAL",
//     isGlobalSpotlight && "GLOBAL",
//   ].filter(Boolean);

//   const spotlightLabel = spotlightTypes.length
//     ? spotlightTypes.join(" • ")
//     : "PROGRESSIVE";

//   const fires = entry?.fireCount ?? entry?.fireCounth ?? 0;
//   const views = entry?.viewCount ?? entry?.views ?? 0;

//   const thumbnail =
//     entry?.media?.thumbnail?.cdnUrl ||
//     entry?.media?.thumbnail?.url;

//   const caption =
//     entry?.caption ||
//     entry?.title ||
//     entry?.performanceName ||
//     "Performance";

//   const arenaName =
//     arena?.arenaName ||
//     entry?.userName ||
//     entry?.username ||
//     entry?.ownerName ||
//     "Arena performer";

//   const talentType = arena?.talentType || "";
//   const region = arena?.region || "";
//   const arenaImage =
//     arena?.profileImage?.publicUrl ||
//     arena?.profileImage?.url;

//   const cardHeight = height || spacing(420);
//   const imageHeight = "69%";

//   const handlePress = () => {
//     if (setSelectedPost) {
//       setSelectedPost(entry);
//     } else {
//       onPress?.(entry);
//     }
//   };

//   return (
//     <View
//       style={{
//         width,
//         height: cardHeight,
//         backgroundColor: "#080808",
//         borderRadius: scale(18),
//         overflow: "hidden",
//       }}
//     >
//       <TouchableOpacity
//         activeOpacity={0.94}
//         onPress={handlePress}
//         style={{
//           flex: 1,
//           backgroundColor: "#0D0D0D",
//           borderRadius: scale(18),
//           overflow: "hidden",
//           borderWidth: 1,
//           borderColor: "rgba(232,185,90,0.22)",
//         }}
//       >
//         {/* PERFORMANCE IMAGE */}
//         <View
//           style={{
//             width: "100%",
//             height: imageHeight,
//             backgroundColor: "#151515",
//           }}
//         >
//           {thumbnail ? (
//             <Image
//               source={{ uri: thumbnail }}
//               resizeMode="cover"
//               style={{
//                 width: "100%",
//                 height: "100%",
//               }}
//             />
//           ) : (
//             <View
//               style={{
//                 flex: 1,
//                 alignItems: "center",
//                 justifyContent: "center",
//                 backgroundColor: "#151515",
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="video-outline"
//                 size={scale(48)}
//                 color="#66615A"
//               />
//               <Text
//                 style={{
//                   color: "#77716A",
//                   fontSize: scale(10),
//                   marginTop: spacing(8),
//                   letterSpacing: 1,
//                 }}
//               >
//                 PERFORMANCE
//               </Text>
//             </View>
//           )}

//           {/* CINEMATIC GRADIENT */}
//           <LinearGradient
//             pointerEvents="none"
//             colors={[
//               "rgba(0,0,0,0.48)",
//               "rgba(0,0,0,0.08)",
//               "transparent",
//               "rgba(0,0,0,0.18)",
//               "rgba(0,0,0,0.88)",
//             ]}
//             locations={[0, 0.25, 0.48, 0.7, 1]}
//             style={{
//               position: "absolute",
//               top: 0,
//               left: 0,
//               right: 0,
//               bottom: 0,
//             }}
//           />

//           {/* TOP LABELS */}
//           <View
//             style={{
//               position: "absolute",
//               top: spacing(12),
//               left: spacing(12),
//               right: spacing(12),
//               flexDirection: "row",
//               justifyContent: "space-between",
//               alignItems: "flex-start",
//             }}
//           >
//             {isSpotlight ? (
//               <View
//                 style={{
//                   flexDirection: "row",
//                   alignItems: "center",
//                   backgroundColor: "rgba(8,8,8,0.82)",
//                   borderWidth: 1,
//                   borderColor: "rgba(232,185,90,0.42)",
//                   borderRadius: scale(8),
//                   paddingHorizontal: spacing(9),
//                   paddingVertical: spacing(6),
//                 }}
//               >
//                 <RisingStarIcon size={scale(19)} />

//                 <View
//                   style={{
//                     marginLeft: spacing(7),
//                   }}
//                 >
//                   <Text
//                     style={{
//                       color: "#FFE3A3",
//                       fontSize: scale(9),
//                       fontWeight: "900",
//                       letterSpacing: 1.1,
//                     }}
//                   >
//                     SPOTLIGHT
//                   </Text>

//                   <Text
//                     style={{
//                       color: "rgba(255,255,255,0.68)",
//                       fontSize: scale(7),
//                       fontWeight: "600",
//                       marginTop: 2,
//                       letterSpacing: 0.7,
//                     }}
//                   >
//                     {spotlightLabel}
//                   </Text>
//                 </View>
//               </View>
//             ) : (
//               <View
//                 style={{
//                   backgroundColor: "rgba(8,8,8,0.72)",
//                   borderRadius: scale(7),
//                   paddingHorizontal: spacing(9),
//                   paddingVertical: spacing(6),
//                 }}
//               >
//                 <Text
//                   style={{
//                     color: "#F2E8D2",
//                     fontSize: scale(8),
//                     fontWeight: "800",
//                     letterSpacing: 1,
//                   }}
//                 >
//                   ARENA PERFORMANCE
//                 </Text>
//               </View>
//             )}

//             <View
//               style={{
//                 width: scale(34),
//                 height: scale(34),
//                 borderRadius: scale(17),
//                 backgroundColor: "rgba(8,8,8,0.72)",
//                 alignItems: "center",
//                 justifyContent: "center",
//                 borderWidth: 1,
//                 borderColor: "rgba(255,255,255,0.12)",
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="play"
//                 size={scale(17)}
//                 color="#FFFFFF"
//                 style={{ marginLeft: 2 }}
//               />
//             </View>
//           </View>

//           {/* ENGAGEMENT METRICS */}
//           <View
//             style={{
//               position: "absolute",
//               right: spacing(13),
//               bottom: spacing(12),
//               flexDirection: "row",
//               alignItems: "center",
//               gap: spacing(13),
//             }}
//           >
//             <View
//               style={{
//                 flexDirection: "row",
//                 alignItems: "center",
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="eye-outline"
//                 size={scale(14)}
//                 color="rgba(255,255,255,0.9)"
//               />

//               <Text
//                 style={{
//                   color: "#FFFFFF",
//                   fontSize: scale(9),
//                   fontWeight: "700",
//                   marginLeft: spacing(4),
//                 }}
//               >
//                 {formatCount(views)}
//               </Text>
//             </View>

//             <View
//               style={{
//                 flexDirection: "row",
//                 alignItems: "center",
//               }}
//             >
//               <MaterialCommunityIcons
//                 name="fire"
//                 size={scale(14)}
//                 color="#E8B95A"
//               />

//               <Text
//                 style={{
//                   color: "#FFE3A3",
//                   fontSize: scale(9),
//                   fontWeight: "800",
//                   marginLeft: spacing(4),
//                 }}
//               >
//                 {formatCount(fires)}
//               </Text>
//             </View>
//           </View>
//         </View>

//         {/* INFORMATION PANEL */}
//         <View
//           style={{
//             flex: 1,
//             paddingHorizontal: spacing(13),
//             paddingVertical: spacing(11),
//             backgroundColor: "#0D0D0D",
//           }}
//         >
//           {/* TOP INFORMATION ROW */}
//           <View
//             style={{
//               flexDirection: "row",
//               alignItems: "center",
//               flex: 1,
//             }}
//           >
//             {/* ARENA AVATAR */}
//             <View
//               style={{
//                 width: scale(49),
//                 height: scale(49),
//                 borderRadius: scale(25),
//                 padding: scale(2),
//                 backgroundColor: "rgba(232,185,90,0.22)",
//                 borderWidth: 1,
//                 borderColor: "rgba(232,185,90,0.55)",
//               }}
//             >
//               {arenaImage ? (
//                 <Image
//                   source={{ uri: arenaImage }}
//                   resizeMode="cover"
//                   style={{
//                     width: "100%",
//                     height: "100%",
//                     borderRadius: scale(23),
//                   }}
//                 />
//               ) : (
//                 <View
//                   style={{
//                     flex: 1,
//                     borderRadius: scale(23),
//                     backgroundColor: "#24201A",
//                     alignItems: "center",
//                     justifyContent: "center",
//                   }}
//                 >
//                   <MaterialCommunityIcons
//                     name="account-outline"
//                     size={scale(23)}
//                     color="#E8B95A"
//                   />
//                 </View>
//               )}
//             </View>

//             {/* ARENA DETAILS */}
//             <View
//               style={{
//                 flex: 1,
//                 marginLeft: spacing(11),
//                 justifyContent: "center",
//                 paddingRight: spacing(5),
//               }}
//             >
//               <Text
//                 numberOfLines={1}
//                 style={{
//                   color: "#F5F0E7",
//                   fontSize: scale(13),
//                   fontWeight: "800",
//                   letterSpacing: 0.15,
//                 }}
//               >
//                 {arenaName}
//               </Text>

//               <Text
//                 numberOfLines={2}
//                 style={{
//                   color: "rgba(255,255,255,0.62)",
//                   fontSize: scale(10),
//                   lineHeight: scale(14),
//                   marginTop: spacing(4),
//                 }}
//               >
//                 {caption}
//               </Text>
//             </View>

//             {/* COUNTRY */}
//             {region ? (
//               <View
//                 style={{
//                   alignItems: "center",
//                   justifyContent: "center",
//                   marginLeft: spacing(5),
//                   paddingLeft: spacing(9),
//                   borderLeftWidth: 1,
//                   borderLeftColor: "rgba(255,255,255,0.1)",
//                 }}
//               >
//                 <CountryFlag
//                   code={region}
//                   size={scale(25)}
//                 />

//                 <Text
//                   style={{
//                     color: "rgba(255,255,255,0.7)",
//                     fontSize: scale(8),
//                     fontWeight: "700",
//                     letterSpacing: 0.7,
//                     marginTop: spacing(4),
//                   }}
//                 >
//                   {region}
//                 </Text>
//               </View>
//             ) : null}
//           </View>

//           {/* BOTTOM CATEGORY ROW */}
//           <View
//             style={{
//               flexDirection: "row",
//               alignItems: "center",
//               justifyContent: "space-between",
//               marginTop: spacing(7),
//               paddingTop: spacing(8),
//               borderTopWidth: 1,
//               borderTopColor: "rgba(255,255,255,0.07)",
//             }}
//           >
//             <View
//               style={{
//                 flexDirection: "row",
//                 alignItems: "center",
//               }}
//             >
//               {talentType ? (
//                 <>
//                   <TalentIconSelector
//                     code={talentType.toUpperCase()}
//                     size={scale(17)}
//                   />

//                   <Text
//                     style={{
//                       color: "#E8B95A",
//                       fontSize: scale(8),
//                       fontWeight: "800",
//                       letterSpacing: 1,
//                       marginLeft: spacing(6),
//                     }}
//                   >
//                     {talentType.toUpperCase()}
//                   </Text>
//                 </>
//               ) : (
//                 <Text
//                   style={{
//                     color: "#E8B95A",
//                     fontSize: scale(8),
//                     fontWeight: "800",
//                     letterSpacing: 1,
//                   }}
//                 >
//                   ARENA
//                 </Text>
//               )}
//             </View>

//             <Text
//               style={{
//                 color: "rgba(255,255,255,0.38)",
//                 fontSize: scale(8),
//                 fontWeight: "700",
//                 letterSpacing: 0.8,
//               }}
//             >
//               {isSpotlight ? "FEATURED PERFORMANCE" : "PERFORMANCE"}
//             </Text>
//           </View>
//         </View>
//       </TouchableOpacity>
//     </View>
//   );
// }



import React from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

import { useGlobalContext } from "../../../context/GlobalProvider";
import { formatCount } from "../../../helper";

import RisingStarIcon from "../../svgIcons/RisingStarIcon";
import CountryFlag from "../../common/CountryFlag";
import TalentIconSelector from "../../common/talentIconSelector";

export default function FeaturedCard({
  entry,
  setSelectedPost,
  onPress,
  width,
  height,
}) {
  const { scale, spacing } = useGlobalContext();

  const arena = entry?.arena || {};

  const isLocalSpotlight = !!entry?.localSpotlight?.spotlight;
  const isRegionalSpotlight = !!entry?.regionalSpotlight?.spotlight;
  const isGlobalSpotlight = !!entry?.globalSpotlight?.spotlight;

  const isSpotlight =
    isLocalSpotlight ||
    isRegionalSpotlight ||
    isGlobalSpotlight;

  const spotlightTypes = [
    isLocalSpotlight && "LOCAL",
    isRegionalSpotlight && "REGIONAL",
    isGlobalSpotlight && "GLOBAL",
  ].filter(Boolean);

  const spotlightLabel = spotlightTypes.length
    ? spotlightTypes.join(" • ")
    : "PROGRESSIVE";

  const fires = entry?.fireCount ?? entry?.fireCounth ?? 0;
  const views = entry?.viewCount ?? entry?.views ?? 0;

  const thumbnail =
    entry?.media?.thumbnail?.cdnUrl ||
    entry?.media?.thumbnail?.url;

  const caption =
    entry?.caption ||
    entry?.title ||
    entry?.performanceName ||
    "Performance";

  const arenaName =
    arena?.arenaName ||
    entry?.userName ||
    entry?.username ||
    entry?.ownerName ||
    "Arena performer";

  const talentType = arena?.talentType || "";
  const region = arena?.region || "";

  const arenaImage =
    arena?.profileImage?.publicUrl ||
    arena?.profileImage?.url;

  const cardHeight = spacing(420);
  const footerHeight = scale(110);
  const imageHeight = cardHeight - footerHeight;

  const handlePress = () => {
    if (setSelectedPost) {
      setSelectedPost(entry);
    } else {
      onPress?.(entry);
    }
  };

  return (
    <View
      style={{
        width,
        height: cardHeight,
        backgroundColor: "#080808",
        borderRadius: scale(18),
        overflow: "hidden",
      }}
    >
      <TouchableOpacity
        activeOpacity={0.94}
        onPress={handlePress}
        style={{
          flex: 1,
          backgroundColor: "#0D0D0D",
          borderRadius: scale(18),
          overflow: "hidden",
          borderWidth: 1,
          borderColor: "rgba(232,185,90,0.28)",
        }}
      >
        {/* PERFORMANCE IMAGE */}
        <View
          style={{
            width: "100%",
            height: imageHeight,
            backgroundColor: "#151515",
          }}
        >
          {thumbnail ? (
            <Image
              source={{ uri: thumbnail }}
              resizeMode="cover"
              style={{
                width: "100%",
                height: "100%",
              }}
            />
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "#151515",
              }}
            >
              <MaterialCommunityIcons
                name="video-outline"
                size={scale(48)}
                color="#66615A"
              />
              <Text
                style={{
                  color: "#77716A",
                  fontSize: scale(10),
                  marginTop: spacing(8),
                  letterSpacing: 1,
                }}
              >
                PERFORMANCE
              </Text>
            </View>
          )}

          {/* CINEMATIC GRADIENT */}
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(0,0,0,0.48)",
              "rgba(0,0,0,0.08)",
              "transparent",
              "rgba(0,0,0,0.18)",
              "rgba(0,0,0,0.88)",
            ]}
            locations={[0, 0.25, 0.48, 0.7, 1]}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
            }}
          />

          {/* TOP LABELS */}
          <View
            style={{
              position: "absolute",
              top: spacing(12),
              left: spacing(12),
              right: spacing(12),
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-start",
            }}
          >
            {isSpotlight ? (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "rgba(8,8,8,0.42)",
                  // borderWidth: 1,
                  // borderColor: "rgba(232,185,90,0.42)",
                  // borderRadius: scale(8),
                  paddingHorizontal: spacing(9),
                  paddingVertical: spacing(6),
                }}
              >
                <RisingStarIcon size={scale(25)} />

                {/* <View style={{ marginLeft: spacing(7) }}>
                  <Text
                    style={{
                      color: "#FFE3A3",
                      fontSize: scale(9),
                      fontWeight: "900",
                      letterSpacing: 1.1,
                    }}
                  >
                    SPOTLIGHT
                  </Text>

                  <Text
                    style={{
                      color: "rgba(255,255,255,0.68)",
                      fontSize: scale(7),
                      fontWeight: "600",
                      marginTop: 2,
                      letterSpacing: 0.7,
                    }}
                  >
                    {spotlightLabel}
                  </Text>
                </View> */}
              </View>
            ) : (
              <View
                style={{
                  backgroundColor: "rgba(8,8,8,0.72)",
                  borderRadius: scale(7),
                  paddingHorizontal: spacing(9),
                  paddingVertical: spacing(6),
                }}
              >
                <Text
                  style={{
                    color: "#F2E8D2",
                    fontSize: scale(8),
                    fontWeight: "800",
                    letterSpacing: 1,
                  }}
                >
                  ARENA PERFORMANCE
                </Text>
              </View>
            )}

            <View
              style={{
                width: scale(34),
                height: scale(34),
                borderRadius: scale(17),
                backgroundColor: "rgba(8,8,8,0.72)",
                alignItems: "center",
                justifyContent: "center",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.12)",
              }}
            >
              <MaterialCommunityIcons
                name="play"
                size={scale(17)}
                color="#FFFFFF"
                style={{ marginLeft: 2 }}
              />
            </View>
          </View>

          {/* ENGAGEMENT METRICS */}
          <View
            style={{
              position: "absolute",
              right: spacing(13),
              bottom: spacing(12),
              flexDirection: "row",
              alignItems: "center",
              gap: spacing(13),
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <MaterialCommunityIcons
                name="eye-outline"
                size={scale(14)}
                color="rgba(255,255,255,0.9)"
              />

              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: scale(9),
                  fontWeight: "700",
                  marginLeft: spacing(4),
                }}
              >
                {formatCount(views)}
              </Text>
            </View>

            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <MaterialCommunityIcons
                name="fire"
                size={scale(14)}
                color="#E8B95A"
              />

              <Text
                style={{
                  color: "#FFE3A3",
                  fontSize: scale(9),
                  fontWeight: "800",
                  marginLeft: spacing(4),
                }}
              >
                {formatCount(fires)}
              </Text>
            </View>
          </View>
        </View>

        {/* FOOTER - FIXED HEIGHT */}
        <View
          style={{
            height: footerHeight,
            flexShrink: 0,
            paddingHorizontal: spacing(13),
            paddingVertical: spacing(11),
            backgroundColor: "#0D0D0D",
          }}
        >
          {/* TOP INFORMATION ROW */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              flex: 1,
            }}
          >
            {/* ARENA AVATAR */}
            <View
              style={{
                width: scale(49),
                height: scale(49),
                borderRadius: scale(25),
                padding: scale(2),
                backgroundColor: "rgba(232,185,90,0.22)",
                borderWidth: 1,
                borderColor: "rgba(232,185,90,0.55)",
              }}
            >
              {arenaImage ? (
                <Image
                  source={{ uri: arenaImage }}
                  resizeMode="cover"
                  style={{
                    width: "100%",
                    height: "100%",
                    borderRadius: scale(23),
                  }}
                />
              ) : (
                <View
                  style={{
                    flex: 1,
                    borderRadius: scale(23),
                    backgroundColor: "#24201A",
                    alignItems: "center",
                    justifyContent: "center",
                  }}
                >
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={scale(23)}
                    color="#E8B95A"
                  />
                </View>
              )}
            </View>

            {/* ARENA DETAILS */}
            <View
              style={{
                flex: 1,
                marginLeft: spacing(11),
                justifyContent: "center",
                paddingRight: spacing(5),
              }}
            >
              <Text
                numberOfLines={1}
                style={{
                  color: "#F5F0E7",
                  fontSize: scale(13),
                  fontWeight: "800",
                  letterSpacing: 0.15,
                }}
              >
                {arenaName}
              </Text>

              <Text
                numberOfLines={2}
                style={{
                  color: "rgba(255,255,255,0.62)",
                  fontSize: scale(10),
                  lineHeight: scale(14),
                  marginTop: spacing(4),
                }}
              >
                {caption}
              </Text>
            </View>

            {/* COUNTRY */}
            {region ? (
              <View
                style={{
                  alignItems: "center",
                  justifyContent: "center",
                  marginLeft: spacing(5),
                  paddingLeft: spacing(9),
                  borderLeftWidth: 1,
                  borderLeftColor: "rgba(255,255,255,0.1)",
                }}
              >
                <CountryFlag
                  code={region}
                  size={scale(25)}
                />

                <Text
                  style={{
                    color: "rgba(255,255,255,0.7)",
                    fontSize: scale(8),
                    fontWeight: "700",
                    letterSpacing: 0.7,
                    marginTop: spacing(4),
                  }}
                >
                  {region}
                </Text>
              </View>
            ) : null}
          </View>

          {/* BOTTOM CATEGORY ROW */}
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginTop: spacing(7),
              paddingTop: spacing(8),
              borderTopWidth: 1,
              borderTopColor: "rgba(255,255,255,0.07)",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              {talentType ? (
                <>
                  <TalentIconSelector
                    code={talentType.toUpperCase()}
                    size={scale(17)}
                  />

                  <Text
                    style={{
                      color: "#E8B95A",
                      fontSize: scale(8),
                      fontWeight: "800",
                      letterSpacing: 1,
                      marginLeft: spacing(6),
                    }}
                  >
                    {talentType.toUpperCase()}
                  </Text>
                </>
              ) : (
                <Text
                  style={{
                    color: "#E8B95A",
                    fontSize: scale(8),
                    fontWeight: "800",
                    letterSpacing: 1,
                  }}
                >
                  ARENA
                </Text>
              )}
            </View>

            <Text
              style={{
                color: "rgba(255,255,255,0.38)",
                fontSize: scale(8),
                fontWeight: "700",
                letterSpacing: 0.8,
              }}
            >
              {isSpotlight
                ? "SPOTLIGHT"
                : "PERFORMANCE"}
            </Text>
          </View>
        </View>
      </TouchableOpacity>
    </View>
  );
}
