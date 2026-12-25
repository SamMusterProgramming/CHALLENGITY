import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { FontAwesome, MaterialCommunityIcons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";

export default function ShareButton({onPress  }) {
  const { scale , spacing} = useGlobalContext()
  const scaleAnim = useRef(new Animated.Value(1)).current;
  return (

    <Pressable
 
    onPress = {onPress}
      className =" flex-row w-[33%]  "
      style={{
        alignItems: "center",
        justifyContent: "center", 
        height : scale(40) ,
        // width :scale(40) ,
      }}
    >

      <Animated.View
        className= "flex-row flex-1 justify-end gap-2 items-center"
        style={{
          // flexDirection: "col",
          transform: [{ scale: scaleAnim }],
        }}
      >

        <MaterialCommunityIcons
            name="share"
            size={scale(24)}
            color="#8FAFC8"
            />

        <Text
          className ="text-center"
          numberOfLines={1}
          style={{
            color: "#fff",
            fontWeight: "800",
            fontSize: scale(10),
          }} >
             112
        </Text>

      </Animated.View>

     

    </Pressable>

  );
}