import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";


export default function LikeButton({ isLiked ,likeCount, onPress }) {
  const {scale , spacing} = useGlobalContext()
  const scaleAnim = useRef(new Animated.Value(1)).current;
  return (

    <Pressable
    onPress={ onPress   }
    className =" flex-row-reverse"
      style={{
        alignItems: "center",
        justifyContent: "center", 
        height : scale(40) ,
        width :scale(40) ,
      }}
     >

      <Animated.View
        className= "justify-center gap-2 items-center"
        style={{
          flexDirection: "col",
          transform: [{ scale: scaleAnim }],
        }}
      >
      
        <MaterialCommunityIcons name="thumb-up" size={scale(25)} color={isLiked ?"lightblue":"white" } />
        
        <Text
          className ="text-center"
          numberOfLines={1}
          style={{
            color: "white",
            fontWeight: "800",
            fontSize: scale(10),
          }}
        >
              {likeCount }
        </Text>

      </Animated.View>

     

    </Pressable>

  );
}