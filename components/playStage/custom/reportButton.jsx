import React, { useRef, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { FontAwesome, Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../context/GlobalProvider";

export default function ReportButton({  setIsModalVisible,
                                        user ,
                                        postData , setAction,setText,
                                        selectedContestant
                                }) {

  const { scale , spacing} = useGlobalContext()
  const scaleAnim = useRef(new Animated.Value(1)).current;
  return (

    <Pressable
        onPress={ ()=> {
            setIsModalVisible(true)
            setAction("FL")
            setText(
              ! postData.flags.find(flag => flag.flagger_id == user._id)?
              `Are you sure you want to flag  ${selectedContestant.name} 's post` 
              :`Are you sure you want to unflag  ${selectedContestant.name} 's post ` )
        }}
        className ="w- [25%] rounded-full p -3 "
        style={{
          alignItems: "center",
          justifyContent: "center", 
          height : scale(40) ,
          width :scale(40) ,
        }}
        >

          <Animated.View
            className= "justify-center  items-center"
            style={{
              flexDirection: "col",
              transform: [{ scale: scaleAnim }],
            }}
          >
              {!postData.flags.find(flag => flag.flagger_id == user._id) && (  
                                          <Ionicons name="flag" size={scale(23)} color="white" />
                                        )}
              {postData.flags.find(flag => flag.flagger_id == user._id) && (
                                          <Ionicons name="flag" size={scale(23)} color="pink" />
                                        )}

          </Animated.View>

    </Pressable>

  );
}