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
      className ="w- [25%] rounded-full p- 3"
      style={{
        alignItems: "center",
        justifyContent: "center", 
         height : scale(40) ,
        width :scale(40) ,
        // backgroundColor:postData.comments.find(c => c.commenter_id == user._id)?"rgba(255, 213, 128,0.15)":"rgba(255,255,255,0.15)" // "rgba(255,215,0,0.15)",
      }}
    >

    <Animated.View
        className= "justify-start gap-2 items-center"
        style={{
          flexDirection: "col",
          transform: [{ scale: scaleAnim }],
        }}
      >

        <MaterialCommunityIcons
          name="comment-multiple"
          size={scale(25)}
          color="white"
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