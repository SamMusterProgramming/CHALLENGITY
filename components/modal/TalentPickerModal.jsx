import React, {
  useMemo,
  useState,
  useEffect,
  useRef,
  useCallback,
} from "react";

import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  Dimensions,
  ScrollView,
  Animated,
  Easing,
  PanResponder,
} from "react-native";

import { Ionicons } from "@expo/vector-icons";
import { talentStages } from "../../utilities/TypeData";
import TalentIconSelector from "../common/talentIconSelector";
import { useGlobalContext } from "../../context/GlobalProvider";

const { height } = Dimensions.get("window");

const SHEET_HEIGHT = height * 0.85;

const GOLD = "#E8B95A";
const GOLD_LIGHT = "#F5D58E";

const COLORS = {
  background: "#080808",
  surface: "#10100F",
  text: "#E9E3D8",
  muted: "rgba(255,255,255,0.62)",
  border: "rgba(232,185,90,0.28)",
};

// --------------------------------------------------
// TALENT ICON REGISTRY
// --------------------------------------------------

const TALENT_ICON_MAP = {
  "microphone-stage": "mic",
  microphone: "mic",
  "mouth-sound": "volume-high",
  guitar: "musical-notes",
  "piano-keys": "grid",
  violin: "musical-notes",
  "drum-kit": "radio",
  turntables: "disc",
  "beat-machine": "headset",

  dancer: "body",
  dumbbell: "barbell",
  acrobatics: "fitness",
  karate: "hand-left",
  parkour: "walk",
  skateboard: "bicycle",
  "lotus-pose": "leaf",

  "magic-wand": "sparkles",
  "mind-reading": "eye",
  "comedy-mask": "happy",
  "theater-masks": "people",
  "ventriloquist-dummy": "chatbubbles",
  "juggling-balls": "ellipse",
  "hand-puppet": "hand-left",
  "stunt-performer": "flash",
  storytelling: "book",

  "paint-palette": "color-palette",
  camera: "camera",
  "film-camera": "film",
  "animation-frames": "images",
  "design-tools": "brush",
  "fashion-hanger": "shirt",
  "makeup-brush": "color-fill",

  microchip: "hardware-chip",

  runway: "person",
  food: "fast-food",
  "chef-hat": "restaurant",
  rubiks: "cube",
  whistle: "musical-note",
};

const getTalentIcon = (iconKey) => {
  return TALENT_ICON_MAP[iconKey] || "sparkles";
};

// --------------------------------------------------
// CATEGORY DATA
// --------------------------------------------------

const TALENT_CATEGORIES = [
  {
    id: "music",
    label: "Music & Instruments",
    description: "Voice, rhythm, instruments and sound",
    icon: "musical-notes",
    talentIds: ["0", "1", "2", "3", "4", "5", "6", "7", "8"],
  },
  {
    id: "physical",
    label: "Dance & Physical",
    description: "Movement, athleticism and physical performance",
    icon: "body",
    talentIds: ["9", "10", "11", "12", "13", "14", "15"],
  },
  {
    id: "entertainment",
    label: "Magic & Entertainment",
    description: "Illusion, comedy and live entertainment",
    icon: "sparkles",
    talentIds: ["16", "17", "18", "19", "20", "21", "22", "24", "25"],
  },
  {
    id: "creative",
    label: "Creative & Visual Arts",
    description: "Art, design and creative expression",
    icon: "color-palette",
    talentIds: ["26", "27", "28", "29", "30", "31", "32"],
  },
  {
    id: "technology",
    label: "Technology",
    description: "Innovation and technical creativity",
    icon: "hardware-chip",
    talentIds: ["33"],
  },
  {
    id: "other",
    label: "Other Talents",
    description: "Unique skills and extraordinary abilities",
    icon: "star",
    talentIds: ["34", "35", "36", "37", "38"],
  },
];

// --------------------------------------------------
// OPTIONAL ICON COMPONENT
// --------------------------------------------------

const TalentIconDisplay = ({
  icon,
  size = 42,
  color = GOLD,
}) => {
  return (
    <View
      style={{
        width: size + 12,
        height: size + 12,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Ionicons
        name={getTalentIcon(icon)}
        size={size}
        color={color}
      />
    </View>
  );
};

// --------------------------------------------------
// TALENT PICKER
// --------------------------------------------------

const TalentPickerModal = ({
  visible,
  onClose,
  selectedTalent,
  onSelectTalent,
  onSelectAll,
}) => {
  const { scale } = useGlobalContext();

  const [modalVisible, setModalVisible] = useState(visible);
  const [selectedCategory, setSelectedCategory] = useState(null);

  const animation = useRef(new Animated.Value(0)).current;
  const closingRef = useRef(false);

  // --------------------------------------------------
  // TALENT DATA
  // --------------------------------------------------

  const allTalents = useMemo(
    () => (Array.isArray(talentStages) ? talentStages : []),
    []
  );

  const currentCategory = useMemo(() => {
    return (
      TALENT_CATEGORIES.find(
        (category) => category.id === selectedCategory
      ) || null
    );
  }, [selectedCategory]);

  const categoryTalents = useMemo(() => {
    if (!currentCategory) return [];

    return allTalents.filter((talent) =>
      currentCategory.talentIds.includes(String(talent.id))
    );
  }, [currentCategory, allTalents]);

  const selectedTalentData = useMemo(() => {
    if (!selectedTalent) return null;

    return (
      allTalents.find(
        (talent) =>
          talent.name === selectedTalent ||
          talent.label === selectedTalent
      ) || null
    );
  }, [selectedTalent, allTalents]);

  // --------------------------------------------------
  // OPEN ANIMATION
  // --------------------------------------------------

  const openAnimation = useCallback(() => {
    closingRef.current = false;

    animation.setValue(0);

    Animated.timing(animation, {
      toValue: 1,
      duration: 330,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: true,
    }).start();
  }, [animation]);

  // --------------------------------------------------
  // CLOSE ANIMATION
  // --------------------------------------------------

  const closeAnimation = useCallback(() => {
    if (closingRef.current) return;

    closingRef.current = true;

    Animated.timing(animation, {
      toValue: 0,
      duration: 240,
      easing: Easing.in(Easing.cubic),
      useNativeDriver: true,
    }).start(({ finished }) => {
      if (finished) {
        setModalVisible(false);
        setSelectedCategory(null);
      }

      closingRef.current = false;
    });
  }, [animation]);

  // --------------------------------------------------
  // VISIBILITY
  // --------------------------------------------------

  useEffect(() => {
    if (visible) {
      setModalVisible(true);
      setSelectedCategory(null);

      requestAnimationFrame(() => {
        openAnimation();
      });
    } else if (modalVisible) {
      closeAnimation();
    }
  }, [visible]);

  // --------------------------------------------------
  // ACTIONS
  // --------------------------------------------------

  const handleClose = useCallback(() => {
    closeAnimation();
    onClose?.();
  }, [closeAnimation, onClose]);

  const handleCategoryPress = useCallback((categoryId) => {
    setSelectedCategory(categoryId);
  }, []);

  const handleBackToCategories = useCallback(() => {
    setSelectedCategory(null);
  }, []);

  const handleTalentPress = useCallback(
    (talent) => {
      onSelectTalent?.(talent.name);
      handleClose();
    },
    [onSelectTalent, handleClose]
  );

  // --------------------------------------------------
  // SWIPE DOWN TO CLOSE
  // --------------------------------------------------

  const panResponder = useRef(
    PanResponder.create({
      onMoveShouldSetPanResponder: (_, gestureState) => {
        return (
          gestureState.dy > 7 &&
          Math.abs(gestureState.dy) > Math.abs(gestureState.dx)
        );
      },

      onPanResponderMove: (_, gestureState) => {
        if (gestureState.dy > 0) {
          animation.setValue(
            Math.max(
              0,
              1 - gestureState.dy / SHEET_HEIGHT
            )
          );
        }
      },

      onPanResponderRelease: (_, gestureState) => {
        const shouldClose =
          gestureState.dy > SHEET_HEIGHT * 0.2 ||
          gestureState.vy > 0.85;

        if (shouldClose) {
          handleClose();
        } else {
          Animated.spring(animation, {
            toValue: 1,
            damping: 24,
            stiffness: 220,
            mass: 0.8,
            useNativeDriver: true,
          }).start();
        }
      },

      onPanResponderTerminate: () => {
        Animated.spring(animation, {
          toValue: 1,
          damping: 24,
          stiffness: 220,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  // --------------------------------------------------
  // ANIMATED STYLES
  // --------------------------------------------------

  const animatedSheetStyle = {
    opacity: animation,
    transform: [
      {
        translateY: animation.interpolate({
          inputRange: [0, 1],
          outputRange: [SHEET_HEIGHT, 0],
        }),
      },
    ],
  };

  const animatedBackdropStyle = {
    opacity: animation.interpolate({
      inputRange: [0, 1],
      outputRange: [0, 0.72],
    }),
  };

  // --------------------------------------------------
  // CATEGORY CARD
  // --------------------------------------------------

  const renderCategory = (category) => {
    const count = allTalents.filter((talent) =>
      category.talentIds.includes(String(talent.id))
    ).length;

    return (
      <TouchableOpacity
        key={category.id}
        activeOpacity={0.76}
        onPress={() => handleCategoryPress(category.id)}
        style={{
          width: "48%",
          minHeight: scale(104),
          marginBottom: scale(12),
          borderRadius: scale(15),
          backgroundColor: COLORS.surface,
          borderWidth: 1,
          borderColor: COLORS.border,
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: scale(12),
          paddingVertical: scale(17),
        }}
      >
        {/* <View
          style={{
            width: scale(34),
            height: scale(34),
            borderRadius: scale(11),
            alignItems: "center",
            justifyContent: "center",
            backgroundColor: "rgba(232,185,90,0.10)",
            marginBottom: scale(10),
          }}
        >
          <Ionicons
            name={category.icon}
            size={scale(15)}
            color={GOLD}
          />
        </View> */}

        <Text
          style={{
            color:"white",
            fontSize: scale(9),
            fontWeight: "900",
            letterSpacing: 0.5,
            textAlign: "center",
            textTransform: "uppercase",
            lineHeight: scale(15),
          }}
        >
          {category.label}
        </Text>

        <Text
          style={{
            color: COLORS.muted,
            fontSize: scale(8),
            marginTop: scale(5),
            fontWeight: "700",
          }}
        >
          {count} TALENTS
        </Text>
      </TouchableOpacity>
    );
  };

  // --------------------------------------------------
  // TALENT CARD
  // --------------------------------------------------

  const renderTalent = (talent) => {
    const isSelected =
      selectedTalent === talent.name ||
      selectedTalent === talent.label;

    return (
      <TouchableOpacity
        key={talent.id}
        activeOpacity={0.75}
        onPress={() => handleTalentPress(talent)}
        style={{
          width: "30.5%",
          minHeight: scale(103),
          marginBottom: scale(10),
          borderRadius: scale(14),
          alignItems: "center",
          justifyContent: "center",
          paddingHorizontal: scale(7),
          paddingVertical: scale(11),
          backgroundColor: isSelected
            ? "rgba(232,185,90,0.09)"
            : "transparent",
          borderWidth: 1,
          borderColor: isSelected
            ? "rgba(232,185,90,0.82)"
            : "rgba(232,185,90,0.23)",
        }}
      >
        <TalentIconSelector
          code={talent.label}
          size={scale(45)}
        />

        <Text
          style={{
            marginTop: scale(7),
            color: isSelected ? GOLD_LIGHT : COLORS.text,
            fontSize: scale(9),
            fontWeight: "800",
            letterSpacing: 0.4,
            textAlign: "center",
            lineHeight: scale(13),
          }}
        >
          {(talent.label || talent.name).toUpperCase()}
        </Text>

        {isSelected && (
          <View
            style={{
              position: "absolute",
              top: scale(7),
              right: scale(7),
            }}
          >
            <Ionicons
              name="checkmark-circle"
              size={scale(14)}
              color={GOLD}
            />
          </View>
        )}
      </TouchableOpacity>
    );
  };

  // --------------------------------------------------
  // SELECTED TALENT
  // --------------------------------------------------

  const renderSelectedTalent = () => {
    if (!selectedTalentData) return null;

    return (
      <View
        style={{
          marginHorizontal: scale(22),
          marginTop: scale(8),
          marginBottom: scale(22),
          paddingHorizontal: scale(4),
          paddingTop: scale(12),
          paddingBottom: scale(4),
          borderTopWidth: 1,
          borderTopColor: "rgba(232,185,90,0.18)",
        }}
      >
        {/* <Text
          style={{
            color: GOLD,
            fontSize: scale(8),
            fontWeight: "900",
            letterSpacing: 1.6,
            marginBottom: scale(10),
          }}
        >
          SELECTED TALENT
        </Text> */}

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
          }}
        >
          <View
            style={{
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <TalentIconSelector
              code={selectedTalentData.label}
              size={scale(61)}
            />
          </View>

          <View
            style={{
              flex: 1,
              marginLeft: scale(13),
            }}
          >
            <Text
              style={{
                color: GOLD_LIGHT,
                fontSize: scale(12),
                fontWeight: "900",
                letterSpacing: 0.5,
              }}
            >
              {selectedTalentData.label || selectedTalentData.name}
            </Text>

            <Text
              style={{
                color: "rgba(255,255,255,0.68)",
                fontSize: scale(9),
                lineHeight: scale(14),
                marginTop: scale(5),
              }}
            >
              {selectedTalentData.description ||
                "Showcase your skills and express your talent."}
            </Text>
          </View>

          <Ionicons
            name="checkmark-circle"
            size={scale(19)}
            color={GOLD}
            style={{ marginLeft: scale(8) }}
          />
        </View>
      </View>
    );
  };

  // --------------------------------------------------
  // MIDDLE CONTENT
  // --------------------------------------------------

  const renderMiddleContent = () => {
    if (currentCategory) {
      return (
        <View
          style={{
            flex: 1,
            width: "100%",
            paddingHorizontal: scale(19),
          }}
        >
          <View
            style={{
              height: scale(38),
              justifyContent: "center",
              alignItems: "flex-start",
              paddingHorizontal: scale(4),
            }}
          >
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleBackToCategories}
              style={{
                flexDirection: "row",
                alignItems: "center",
                paddingVertical: scale(8),
                paddingRight: scale(12),
              }}
            >
              <Ionicons
                name="arrow-back"
                size={scale(15)}
                color={GOLD}
              />

              <Text
                style={{
                  marginLeft: scale(7),
                  color: GOLD,
                  fontSize: scale(10),
                  fontWeight: "800",
                  letterSpacing: 1,
                }}
              >
                ALL CATEGORIES
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{
              flexGrow: 1,
              justifyContent: "center",
              alignItems: "center",
              paddingVertical: scale(8),
            }}
            showsVerticalScrollIndicator={false}
          >
            <View
              style={{
                width: "100%",
                flexDirection: "row",
                flexWrap: "wrap",
                justifyContent: "center",
                alignContent: "center",
                gap: scale(10),
              }}
            >
              {categoryTalents.map(renderTalent)}
            </View>

            {categoryTalents.length === 0 && (
              <Text
                style={{
                  color: COLORS.text,
                  textAlign: "center",
                  fontSize: scale(12),
                  padding: scale(20),
                }}
              >
                No talents found in this category.
              </Text>
            )}
          </ScrollView>
        </View>
      );
    }

    return (
      <ScrollView
        style={{ flex: 1, width: "100%" }}
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: "center",
          paddingHorizontal: scale(19),
          paddingVertical: scale(10),
        }}
        showsVerticalScrollIndicator={false}
      >
        <View
          style={{
            width: "100%",
            flexDirection: "row",
            flexWrap: "wrap",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          {TALENT_CATEGORIES.map(renderCategory)}
        </View>
      </ScrollView>
    );
  };

  // --------------------------------------------------
  // RENDER
  // --------------------------------------------------

  return (
    <Modal
      visible={modalVisible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={handleClose}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        {/* BACKDROP */}

        <Animated.View
          pointerEvents="none"
          style={[
            {
              position: "absolute",
              top: 0,
              bottom: 0,
              left: 0,
              right: 0,
              backgroundColor: "#000000",
            },
            animatedBackdropStyle,
          ]}
        />

        <Pressable
          onPress={handleClose}
          style={{
            position: "absolute",
            top: 0,
            bottom: 0,
            left: 0,
            right: 0,
          }}
        />

        {/* BOTTOM SHEET */}

        <Animated.View
          style={[
            {
              width: "100%",
              // maxWidth: 430,
              height: SHEET_HEIGHT,
              backgroundColor: COLORS.background,
              // borderTopLeftRadius: scale(25),
              // borderTopRightRadius: scale(25),
              overflow: "hidden",

              // Only the top edge has a border.
              borderTopWidth: 1,
              borderTopColor: "rgba(232,185,90,0.48)",

              // No left, right, or bottom borders.
              borderLeftWidth: 0,
              borderRightWidth: 0,
              borderBottomWidth: 0,

              shadowColor: "#000000",
              shadowOffset: {
                width: 0,
                height: -8,
              },
              shadowOpacity: 0.28,
              shadowRadius: 20,
              elevation: 22,
            },
            animatedSheetStyle,
          ]}
        >
          {/* DRAG HANDLE */}

          <View
            {...panResponder.panHandlers}
            style={{
              width: "100%",
              alignItems: "center",
              paddingTop: scale(10),
              paddingBottom: scale(5),
            }}
          >
            <View
              style={{
                width: scale(38),
                height: scale(4),
                borderRadius: scale(4),
                backgroundColor: "rgba(255,255,255,0.23)",
              }}
            />
          </View>

          {/* HEADER */}

          <View
            style={{
              alignItems: "center",
              paddingTop: scale(12),
              paddingBottom: scale(17),
              paddingHorizontal: scale(22),
            }}
          >
            <TouchableOpacity
              activeOpacity={0.7}
              onPress={handleClose}
              style={{
                position: "absolute",
                right: scale(13),
                top: scale(5),
                zIndex: 10,
                width: scale(36),
                height: scale(36),
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Ionicons
                name="close"
                size={scale(25)}
                color="rgba(255,255,255,0.72)"
              />
            </TouchableOpacity>

            <View
              style={{
                width: scale(43),
                height: scale(43),
                borderRadius: scale(14),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(232,185,90,0.10)",
                marginBottom: scale(10),
              }}
            >
              <Ionicons
                name={currentCategory ? "grid" : "sparkles"}
                size={scale(22)}
                color={GOLD}
              />
            </View>

            <Text
              style={{
                color: GOLD,
                fontSize: scale(14),
                fontWeight: "900",
                letterSpacing: 2,
                textAlign: "center",
              }}
            >
              {currentCategory
                ? currentCategory.label
                : "CHOOSE TALENT"}
            </Text>

            <Text
              style={{
                color: COLORS.muted,
                fontSize: scale(10),
                fontWeight: "500",
                marginTop: scale(6),
                letterSpacing: 0.3,
                textAlign: "center",
              }}
            >
              {currentCategory
                ? currentCategory.description
                : "Explore a category and discover your talent"}
            </Text>
          </View>

          {/* MIDDLE SECTION */}

          <View
            style={{
              flex: 1,
              minHeight: 0,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {renderMiddleContent()}
          </View>

          {/* SELECTED TALENT / BOTTOM AREA */}

          {renderSelectedTalent()}

          {/* RESERVED BOTTOM BREATHING SPACE */}

          <View
            style={{
              height: scale(10),
            }}
          />
        </Animated.View>
      </View>
    </Modal>
  );
};

export default TalentPickerModal;