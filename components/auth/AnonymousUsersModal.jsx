import React, { useEffect, useRef, useState } from "react";
import {
  Modal,
  View,
  Text,
  FlatList,
  Pressable,
  Image,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { useGlobalContext } from "../../context/GlobalProvider";

export default function AnonymousUsersModal({
  visible,
  data = [],
  selectedUser,
  onSelect,
  onClose,
}) {
  const { scale, spacing } = useGlobalContext();
   


  const selectedId = selectedUser?._id?.toString();

  const renderItem = ({ item, index }) => {
    const isSelected = item?._id?.toString() === selectedId;

    return (
      <Pressable
        onPress={() => onSelect?.(item)}
        style={{
          flexDirection: "row",
          alignItems: "center",
          padding: spacing(3),
          marginBottom: spacing(8),
          borderRadius: scale(15),
          backgroundColor: isSelected
            ? "rgba(201,181,138,0.10)"
            : "rgba(255,255,255,0.035)",
          borderWidth: 1,
          borderColor: isSelected
            ? "rgba(201,181,138,0.55)"
            : "rgba(255,255,255,0.055)",
        }}
      >
        <Image
          source={{
            uri:
              item?.profileImage?.publicUrl ||
              "https://cdn.challenmemey.com/file/challengify-Images/avatar/avatar.png",
          }}
          style={{
            width: scale(38),
            height: scale(38),
            borderRadius: 999,
            backgroundColor: "#252A33",
          }}
        />

        <View style={{ flex: 1, marginLeft: spacing(12) }}>
          <Text
            numberOfLines={1}
            style={{
              color: "#F3F3F1",
              fontSize: scale(12),
              fontWeight: "700",
            }}
          >
            {item?.name || item?.username || "Anonymous User"}
          </Text>

          <Text
            numberOfLines={1}
            style={{
              color: "#9298A3",
              fontSize: scale(11),
              marginTop: spacing(1),
            }}
          >
            {item?.email}
          </Text>
        </View>

        {isSelected && (
          <View
            style={{
              width: scale(7),
              height: scale(7),
              borderRadius: scale(5),
              backgroundColor: "#C9B58A",
              marginLeft: spacing(2),
            }}
          />
        )}
      </Pressable>
    );
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View
        style={{
          flex: 1,
          backgroundColor: "rgba(0,0,0,0.78)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: spacing(5),
        }}
      >
        <Pressable
          onPress={onClose}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />

        <View
          style={{
            width: "100%",
            maxHeight: "75%",
            backgroundColor: "#141820",
            borderRadius: scale(22),
            borderWidth: 1,
            borderColor: "rgba(255,255,255,0.09)",
            overflow: "hidden",
          }}
        >
          <LinearGradient
            colors={[
              "rgba(255,255,255,0.045)",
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
              paddingHorizontal: spacing(4),
              paddingTop: spacing(5),
              paddingBottom: spacing(4),
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text
                style={{
                  color: "#F5F5F2",
                  fontSize: scale(17),
                  fontWeight: "800",
                }}
              >
                Select Account
              </Text>

              <Text
                style={{
                  color: "#858C98",
                  fontSize: scale(11),
                  marginTop: spacing(1),
                }}
              >
                Choose a prototype account
              </Text>
            </View>

            <Pressable
              onPress={onClose}
              hitSlop={10}
              style={{
                width: scale(32),
                height: scale(32),
                borderRadius: scale(11),
                backgroundColor: "rgba(255,255,255,0.07)",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Text
                style={{
                  color: "#D5D8DE",
                  fontSize: scale(20),
                }}
              >
                ×
              </Text>
            </Pressable>
          </View>

          <View
            style={{
              height: 1,
              backgroundColor: "rgba(255,255,255,0.07)",
            }}
          />

          {/* Users */}
          <FlatList
            data={data}
            keyExtractor={(item) => item._id.toString()}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              padding: spacing(3),
            }}
            ListEmptyComponent={
              <View
                style={{
                  alignItems: "center",
                  paddingVertical: spacing(8),
                }}
              >
                <Text
                  style={{
                    color: "#9298A3",
                    fontSize: scale(13),
                  }}
                >
                  No prototype accounts available
                </Text>
              </View>
            }
          />

          <View
            style={{
              height: 1,
              backgroundColor: "rgba(255,255,255,0.07)",
            }}
          />

          <View
            style={{
              paddingVertical: spacing(3),
              alignItems: "center",
            }}
          >
            <Text
              style={{
                color: "#777F8C",
                fontSize: scale(11),
              }}
            >
              {data.length} accounts available
            </Text>
          </View>
        </View>
      </View>
    </Modal>
  );
}