

import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Modal,
  FlatList,
  Pressable,
  Animated,
  Easing,
  useWindowDimensions,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import ContestantCardItem from "./ContestantCardItem";
import { useGlobalContext } from "../../../../context/GlobalProvider";

export default function ContestantSelectorSheet({
  visible,
  contestants = [],
  selectedContestant,
  onSelect,
  onVoteSelect,
  onClose,
  voterEntry,
}) {
    console.log(visible)
  const { height } = useWindowDimensions();
  const { scale, spacing } = useGlobalContext();
  const [mounted, setMounted] = useState(visible);
  const sheetHeight = height - scale(180);
  const translateY = useRef(
    new Animated.Value(sheetHeight)
  ).current;

  const backdropOpacity = useRef(
    new Animated.Value(0)
  ).current;

  const animationRef = useRef(null);

  useEffect(() => {
    if (visible) {
      setMounted(true);
    }
  }, [visible]);

  useEffect(() => {
    if (!mounted) return;

    animationRef.current?.stop();

    if (visible) {
      translateY.setValue(sheetHeight);
      backdropOpacity.setValue(0);

      animationRef.current = Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 280,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]);
    } else {
      animationRef.current = Animated.parallel([
        Animated.timing(translateY, {
          toValue: sheetHeight,
          duration: 260,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 220,
          easing: Easing.out(Easing.ease),
          useNativeDriver: true,
        }),
      ]);
    }

    animationRef.current.start(({ finished }) => {
      if (finished && !visible) {
        setMounted(false);
      }
    });

    return () => {
      animationRef.current?.stop();
    };
  }, [
    visible,
    mounted,
    sheetHeight,
    translateY,
    backdropOpacity,
  ]);

  const closeSheet = () => {
    onClose?.();
  };

  const handleSelect = (contestant) => {
    onSelect?.(contestant);
    onClose?.();
  };

  const handleVote = (contestant) => {
    onVoteSelect?.(contestant);
  };

  const selectedId = selectedContestant?._id?.toString();

  const renderItem = ({ item, index }) => (
    <View
      style={{
        flex: 1,
        paddingHorizontal: spacing(1),
      }}
    >
      <ContestantCardItem
        contestant={item}
        voterEntry={voterEntry}
        index={index}
        isSelected={
          item?._id?.toString() === selectedId
        }
        onPress={() => handleSelect(item)}
        onPressVote={() => handleVote(item)}
        scale={scale}
        spacing={spacing}
      />
    </View>
  );

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeSheet}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
        }}
      >
        {/* Dim background */}
        <Animated.View
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            opacity: backdropOpacity,
            backgroundColor: "rgba(0,0,0,0.72)",
          }}
        >
          <Pressable
            style={{ flex: 1 }}
            onPress={closeSheet}
          />
        </Animated.View>

        {/* Bottom sheet */}
        <Animated.View
          renderToHardwareTextureAndroid
          style={{
            height: sheetHeight,
            width: "100%",
            backgroundColor: "rgba(0,0,0,0.78)",
            borderTopLeftRadius: scale(25),
            borderTopRightRadius: scale(25),
            paddingBottom: spacing(8),
            overflow: "hidden",
            borderTopWidth: 1,
            borderColor: "rgba(255,255,255,0.10)",
            transform: [{ translateY }],
          }}
        >
          <LinearGradient
            colors={[
              "rgba(255,255,255,0.035)",
              "rgba(255,255,255,0)",
            ]}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: scale(100),
            }}
            pointerEvents="none"
          />

          {/* Header */}
          <View
            style={{
              alignItems: "center",
              paddingTop: spacing(12),
              paddingBottom: spacing(3),
              paddingHorizontal: spacing(4),
              marginBottom: scale(12),
            }}
          >
            <View
              style={{
                width: scale(40),
                height: scale(3),
                borderRadius: scale(5),
                backgroundColor: "#555B65",
                marginBottom: spacing(3),
              }}
            />

            <View
              style={{
                width: "95%",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "space-between",
              }}
            >
              <View style={{ flex: 1 }}>
                <Text
                  style={{
                    color: "#F7F7F5",
                    fontSize: scale(15),
                    fontWeight: "800",
                  }}
                >
                  Select Contestant
                </Text>
              </View>

              <Pressable
                onPress={closeSheet}
                hitSlop={10}
                style={{
                  width: scale(34),
                  height: scale(34),
                  borderRadius: scale(12),
                  backgroundColor: "rgba(255,255,255,0.07)",
                  alignItems: "center",
                  justifyContent: "center",
                }}
              >
                <Text
                  style={{
                    color: "#D5D8DE",
                    fontSize: scale(19),
                  }}
                >
                  ×
                </Text>
              </Pressable>
            </View>
          </View>

          {/* Contestant grid */}
          <FlatList
            data={contestants}
            renderItem={renderItem}
            keyExtractor={(item) => item._id.toString()}
            numColumns={2}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingHorizontal: spacing(2),
              paddingTop: spacing(1),
              paddingBottom: spacing(5),
            }}
            columnWrapperStyle={{
              justifyContent: "space-between",
              gap: spacing(5),
            }}
            initialNumToRender={12}
            windowSize={5}
          />

          <View
            style={{
              paddingVertical: scale(16),
            }}
            className="w-full p-4 items-center justify-center bg-[black"
          >
            <Text
              style={{
                color: "#fff",
                fontSize: scale(13),
                fontWeight: "600",
              }}
            >
              Contestants {contestants.length}
            </Text>
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}
