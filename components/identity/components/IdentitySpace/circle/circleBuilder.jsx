
import React from "react";
import {
  View,
  Text,
  Pressable,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

import { useGlobalContext } from "../../../../../context/GlobalProvider";
import SectionTrail from "../legacy/custom/sectionTrail";
import DiscoverPeopleButton from "../legacy/custom/discoverPeopleButton";

export default function CircleBuilder() {
  const {
    user,
    spacing,
    scale,
  } = useGlobalContext();

  const GOLD = "#E8B95A";

  return (
    <>
      <View
        style={{
          width: "100%",
          paddingBottom: spacing(46),
        }}
      >
        <View
          style={{
            paddingHorizontal: spacing(4),
            paddingTop: spacing(22),
            // paddingBottom: spacing(20),
          }}
        >
          {/* TITLE */}

          <View
            className="flex-row items-center justify-center"
            style={{
              gap: spacing(8),
            }} >
               <Text
                style={{
                  color: GOLD,
                  fontSize: scale(16),
                  lineHeight: scale(32),
                  fontWeight: "900",
                  letterSpacing: scale(-0.5),
                }}
                >
                Build your circle
              </Text>
              <SectionTrail type="arena" />
          </View>
         
          {/* INTRODUCTION */}
          <Text
            style={{
              marginTop: spacing(10),
              color: "rgba(244,240,232,0.99)",
              fontSize: scale(12),
              lineHeight: scale(20),
            }}
          >
            Discover people, reconnect with friends, and
            build a network around the talents and passions
            that bring people together. Your next connection
            could be closer than you think.
          </Text>
          <DiscoverPeopleButton scale={scale} spacing={spacing} onPress={() => setOpenModal(true)} />
        </View>
      </View>
    </>
  );
}
