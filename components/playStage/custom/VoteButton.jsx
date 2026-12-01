import React, { useEffect, useRef, useState } from "react";
import { View, Text, Pressable, Animated } from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

export default function VoteButton({position , 
                                   onPress , 
                                   isVoted , 
                                   voteCount ,
                                   scale, spacing
                                }) {
  const scaleAnim = useRef(new Animated.Value(1)).current;
  const handleVote = () => {
    Animated.sequence([
      Animated.spring(scaleAnim, {
        toValue: 1.4,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Pressable
      onPress={ onPress }
      className ="flex-row p-3 px-4 gap-3 items-end "
      style={{
        // alignItems: "center",
        // justifyContent: "center", 
        borderRadius: scale(18),
        backgroundColor:isVoted?"rgba(255,215,0,0.1)":"rgba(255,255,255,0.15)" 
      }}
    >

       <LinearGradient
         colors={
          isVoted
            ? ["#C96F72", "#D98789", "#E5A0A0", "#D98789", "#C96F72"]
            : ["#D8C5C5", "#E2D3D3", "#EAE0E0", "#E2D3D3", "#D8C5C5"]
           }
          start={{
            x: 0,
            y: 0,
          }}
          end={{
            x: 1,
            y: 1,
          }}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
            borderRadius: scale(18),
          }}
        />

      <Animated.View
        className= "justify-center  items- end"
        style={{
          flexDirection: "row",
          width : position == "T" ? scale(40) : scale(34),
          transform: [{ scale: scaleAnim }],
        }}
        >
        <MaterialCommunityIcons
          name="trophy"
          size = { isVoted ? (position == "T"? scale(25) : scale(18)) : (position == "T"? scale(25) : scale(15))}
          color={isVoted? "gold":"gray"}
        />
      </Animated.View>

      <View
      style = {{
        width : position == "T" ? scale(40) : scale(34),
      }}
      className = "flex-col items-center" >
          <Text
            className ="bord er-b bor der-white"
              style={{
                color: isVoted? "white":"black",
                // marginLeft: 6,
                fontWeight: "700",
                fontSize: position == "T" ? scale(9) : scale(7.8),
              }}
              >
                  {voteCount}
          </Text>
          <Text
            style={{
              color:isVoted? "white":"black",
              fontSize: position == "T" ? scale(9) : scale(7.8),
              marginTop: 5,
              fontWeight: "800",
             }}
             className = "uppercase"
            >
            {isVoted?`voted` : `Vote`}
            {/* {postData.votes.find(vote => vote.voter_id == user._id)?`You've Voted for ${selectedContestant.name}'s performance` : `Vote for ${selectedContestant.name}'s performance`} */}
          </Text>
      </View>
      

    </Pressable>

  );
}