import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { FontAwesome, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";

export default function FeedButton({ feedCount, onPress }) {

  const {scale , spacing} = useGlobalContext()
  const scaleAnim = useRef(new Animated.Value(1)).current;
  return (

  <Pressable
      onPress={onPress}
      className ="w-[33%]  "
      style={{
        alignItems: "center",
        justifyContent: "center", 
         height : scale(40) ,
        // width :scale(40) ,
        // backgroundColor:postData.comments.find(c => c.commenter_id == user._id)?"rgba(255, 213, 128,0.15)":"rgba(255,255,255,0.15)" // "rgba(255,215,0,0.15)",
      }}
    >

    <Animated.View
        className= "flex-row flex-1 justify-center gap-2 items-center"
        style={{
          // flexDirection: "col",
          transform: [{ scale: scaleAnim }],
        }}
      >

        <MaterialCommunityIcons
          name="comment-multiple"
          size={scale(19)}
          color="#C47B45"
        />

        <Text
        className ="text-center"
          style={{
            color: "white",
            fontWeight: "800",
            fontSize: scale(10),
          }}
        >
            {feedCount}
        </Text>

    </Animated.View>

  </Pressable>

  );
}