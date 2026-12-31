import React from "react";
import {
  useProfileSpace,
} from "../../context/ProfileSpaceContext";
import Arenas from "./arena/arenas";
import Stages from "./stage/stages";
import Spotlights from "./spotlight/spotlights";
import Performances from "./performance/performances";
import LegacyOverview from "./LegacyOverview";
import { useGlobalContext } from "../../../../../context/GlobalProvider";
import { Text, useWindowDimensions, View } from "react-native";


export default function LegacyContent({
  profile, arenas , friends, stages, followers, followings
}) {
   
  const {
    activeSpace,
    activeLegacyTab,
  } = useProfileSpace();

  const {
    spacing,
    scale,
    user,
  } = useGlobalContext();

  const isSpotlight = (post) =>
    post?.globalSpotlight?.spotlight === true ||
    post?.regionalSpotlight?.spotlight === true ||
    post?.localSpotlight?.spotlight === true;

  const allPerformances = arenas.flatMap((arena) =>
    Array.isArray(arena.posts)
      ? arena.posts
      : [] 
  );

  const spotlights = arenas.flatMap((arena) =>
    Array.isArray(arena.posts)
      ? arena.posts.filter(isSpotlight)
      : []
  );

  const { width } = useWindowDimensions();

  if (activeSpace !== "legacy") {
    return null;
  }

  return (
    <View
    style={{
      width: "100%",
      paddingHorizontal: spacing(10),
      marginVertical: spacing(16),
    }}
    // className = "items-center justify-center "
    className= "bor der-x-[rgba(232,185,90,0.38)] self-center items-center b order -[rgba(232,185,90,0.38)] rounded-b-3xl rounded-tr-3xl border-[1px]"  >

     {/* ARENA SECTION  */}
     {(arenas.length > 0 || stages.length > 0  ) && (
    <View
    style={{
      paddingHorizontal: spacing(12),
      width,
    }}
    className="justify-center self-center w- full items-center"
     >
      {(arenas.length > 0 ) && (
      <Arenas data = {arenas} title = {"Arenas"} textHeader = {"ARENA SPACE"}
      description1 = {`Track ${profile.name.split(" ")[0]}'s arenas, follow his journey, provide feeds and fire his  `}
      description2 = {` , watch his talent evolve.`} />
      )}

     {(stages.length > 0 ) && (
      <Stages profile={profile}  data = {stages} title = "Stages" textHeader = {"STAGE SPACE"} 
      description1={`${profile.name.split(" ")[0]}'s journey on every stage . Revisit the competitions he's been part of, relive his `} />
     )}

  </View>
     )} 



    {(allPerformances .length > 0 || spotlights.lenght > 0) && (
    <View
      style={{
        paddingHorizontal: spacing(12),
        width,
      }}
      className="justify-center  items-center"   >
          
        {/* <Performances data = {allPerformances || []} title = "Performances" textHeader = {"PERFORMANCES"} 
        description1={`Revisit ${profile.name.split(" ")[0]}'s moments across all arenas, track his progress, and see how his talent evolves with every `} 
        description2={``}/> */}

        <Performances data = {spotlights || []}  title = "Spotlights" textHeader={`SPOTLIGHTS`}
        description1={`${profile.name.split(" ")[0]}'s talent is reaching new heights. Discover the `}
        description2={` earning the spotlight .`}/>
    </View>
    )}

    </View>
  )
}