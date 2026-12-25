import React from "react";
import {
  useProfileSpace,
} from "../../context/ProfileSpaceContext";
import Friends from "./friend/friends";
import Requests from "./request/requests";
import CircleOverview from "./circleOverview";
import Follows from "./follow/follows";
import { Text, useWindowDimensions, View } from "react-native";
import { useGlobalContext } from "../../../../../context/GlobalProvider";



export default function CircleContent({
  friends , followers , followings , profile
}) {
  const {
    activeSpace,
  } = useProfileSpace();

  const {
    userFriends,
    userFollowers,
    userFollowings,
    userFriendRequestsReceived ,
    spacing,
    scale,
    user,
  } = useGlobalContext();

  const { width } = useWindowDimensions();


  if (activeSpace !== "circle") {
    return null;
  }
  return (
    <View
    style={{
      width: "100%",
      paddingHorizontal: spacing(10),
      marginTop: spacing(16),
    }}
    // className = "items-center justify-center "
    className= "bord er-x-[rgba(232,185,90,0.38)] self-center items-center bor der-[rgba(232,185,90,0.38)] rounded-b-3xl rounded-tr-3xl border-[1px]"  >

    {(friends.users?.length > 0 || followers.users?.length > 0 || followings.users.length > 0) && (
    <View
      style={{
        paddingHorizontal: spacing(18),
        width,
      }}
      className="justify-center w- full items-center"
      >
        <Friends data = {friends.users} title ="Friends" textHeader = {`FRIENDS`} type = "FRIENDS"
        description1={`${profile.name?.trim().split(/\s+/)[0] ?? ""}'s friends  who share his journey and make every connection meaningful.`}/>

        <Friends data = {followers.users} title ="Followers" textHeader ={`FOLLOWERS`} type = "FOLLOWERS"
        description1={`the people keeping up with ${profile.name?.trim().split(/\s+/)[0] ?? ""}'s performances and watching his talent evolve.`} />
        
        <Friends data = {userFollowings.users} title ="Followings" textHeader = {`FOLLOWINGS`} type = "FOLLOWINGS"
        description1={` the talented people  ${profile.name?.trim().split(/\s+/)[0] ?? ""}  is following and keeping up with their performances`}/>
    </View>
  )}

   </View>
  )
}
