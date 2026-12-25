
import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  useWindowDimensions,
} from "react-native";
import Modal from "react-native-modal";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";

export default function GlobalActionModal({
  request,
  onClose,
}) {
  const [isConfirming, setIsConfirming] = useState(false);

  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const scale = (value) => Math.min(width / 390, 1.1) * value;

  const closeModal = () => {
    if (isConfirming) return;
    onClose();
  };

  const confirmAction = async () => {
    if (!request?.onConfirm || isConfirming) return;

    try {
      setIsConfirming(true);
      await request.onConfirm();
      onClose();
    } catch (error) {
      console.error("Confirmation action failed:", error);
      request.onError?.(error);
    } finally {
      setIsConfirming(false);
    }
  };

  if (!request) return null;

  const isDestructive = !!request.destructive;

  return (
    <Modal
      isVisible={!!request}
      onBackdropPress={closeModal}
      onBackButtonPress={closeModal}
      animationIn="slideInUp"
      animationOut="slideOutDown"
      animationInTiming={300}
      animationOutTiming={220}
      backdropOpacity={0.72}
      useNativeDriver
      hideModalContentWhileAnimating
      statusBarTranslucent
      style={{
        justifyContent: "flex-end",
        margin: 0,
      }}
    >
      <View
        style={{
          width: "100%",
          maxWidth: 560,
          alignSelf: "center",
          backgroundColor: "#101012",
          borderTopLeftRadius: scale(25),
          borderTopRightRadius: scale(25),
        //   borderTopWidth: 1,
        //   borderColor: "rgba(221,162,28,0.25)",
          paddingBottom: Math.max(insets.bottom, 14),
          overflow: "hidden",
        }}
      >
        {/* TOP GOLD ACCENT */}
        <LinearGradient
          colors={["#000000", "#E2BD68", "#000000"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={{
            height: 3.5,
            width: "100%",
          }}
        />

        {/* HANDLE */}
        <View
          style={{
            alignItems: "center",
            paddingTop: 11,
            // paddingBottom: 17,
          }}
        >
          <View
            style={{
              width: 35,
              height: 3,
              borderRadius: 5,
              backgroundColor: "#48433A",
            }}
          />
        </View>

        {/* HEADER */}
        {/* <View
          style={{
            paddingHorizontal: 22,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: 20,
          }}
        >
          <View style={{ flex: 1, paddingRight: 12 }}>

            <Text
              style={{
                color: "#F5F1E8",
                fontSize: scale(21),
                fontWeight: "800",
                marginTop: 5,
                letterSpacing: 0.2,
              }}
            >
              {request.title || "Confirm Action"}
            </Text>
          </View>

          <TouchableOpacity
            onPress={closeModal}
            disabled={isConfirming}
            activeOpacity={0.7}
            style={{
              width: scale(34),
              height: scale(34),
              borderRadius: scale(17),
              backgroundColor: "#1C1C1E",
              borderWidth: 1,
              borderColor: "#343238",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Ionicons
              name="close"
              size={scale(17)}
              color="#BEB8AD"
            />
          </TouchableOpacity>
        </View> */}

        {/* MESSAGE */}
        <View
          style={{
            paddingHorizontal: 22,
            marginVertical: 31,
          }}
        >
          <View
            style={{
              backgroundColor: "#18181A",
              borderRadius: scale(14),
              borderWidth: 1,
              borderColor: "#29282A",
              paddingHorizontal: 16,
              paddingVertical: 16,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 9,
                gap: 8,
              }}
            >
              <Ionicons
                name={
                  isDestructive
                    ? "alert-circle-outline"
                    : "shield-checkmark-outline"
                }
                size={scale(15)}
                color={isDestructive ? "#CF7777" : "#DDBB70"}
              />

              <Text
                style={{
                  color: isDestructive ? "#CF8585" : "#DDBB70",
                  fontSize: scale(11),
                  fontWeight: "900",
                  letterSpacing: 1.5,
                }}
              >
                {isDestructive ? "PLEASE NOTE" : "CONFIRMATION"}
              </Text>
            </View>

            <Text
              style={{
                color: "#D5D1CA",
                fontSize: scale(13),
                lineHeight: scale(21),
                fontWeight: "500",
              }}
            >
              {request.message}
            </Text>
          </View>
        </View>

        {/* ACTION BUTTONS */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 25,
            paddingHorizontal: 22,
            paddingBottom : 16
          }}
        >
          {/* CANCEL */}
          <TouchableOpacity
            disabled={isConfirming}
            onPress={closeModal}
            activeOpacity={0.75}
            style={{
              flex: 1,
              height: scale(46),
              borderRadius: scale(13),
              backgroundColor: "#202023",
              borderWidth: 1,
              borderColor: "#38363A",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: "#BDB8B0",
                fontSize: scale(11),
                fontWeight: "800",
                letterSpacing: 1,
              }}
            >
              {request.cancelText || "CANCEL"}
            </Text>
          </TouchableOpacity>

          {/* CONFIRM */}
          <TouchableOpacity
            disabled={isConfirming}
            onPress={confirmAction}
            activeOpacity={0.85}
            style={{
              flex: 1.25,
              height: scale(46),
              borderRadius: scale(13),
              overflow: "hidden",
              alignItems: "center",
              justifyContent: "center",
              flexDirection: "row",
              gap: 8,
              borderWidth: 1,
              borderColor: isDestructive
                ? "rgba(220,120,120,0.35)"
                : "rgba(255,225,155,0.35)",
            }}
          >
            <LinearGradient
              colors={
                isDestructive
                  ? ["#C87979", "#B65359", "#963D45"]
                  : ["#E8C66F", "#DDB34E", "#BD8B2D"]
              }
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={{
                position: "absolute",
                top: 0,
                bottom: 0,
                left: 0,
                right: 0,
              }}
            />

            {isConfirming ? (
              <ActivityIndicator
                color={isDestructive ? "#FFFFFF" : "#251B0B"}
                size="small"
              />
            ) : (
              <>
                <Ionicons
                  name={
                    isDestructive
                      ? "trash-outline"
                      : "checkmark-circle-outline"
                  }
                  size={scale(16)}
                  color={isDestructive ? "#FFFFFF" : "#30220C"}
                />

                <Text
                  numberOfLines={1}
                  style={{
                    color: isDestructive ? "#FFFFFF" : "#30220C",
                    fontSize: scale(11),
                    fontWeight: "900",
                    letterSpacing: 0.8,
                  }}
                >
                  {request.confirmText || "CONFIRM"}
                </Text>
              </>
            )}
          </TouchableOpacity>
        </View>

        {/* BOTTOM BRAND DETAIL */}
        <View
          style={{
            alignItems: "center",
            marginTop: 17,
          }}
        >
          <Text
            style={{
              color: "#65583D",
              fontSize: scale(12),
              fontWeight: "800",
              letterSpacing: 2.5,
            }}
          >
            ITRI
          </Text>
        </View>
      </View>
    </Modal>
  );
}
