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
  FlatList,
  Pressable,
  Animated,
  PanResponder,
  useWindowDimensions,
  Easing,
} from "react-native";

import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const REGIONS = [
  {
    id: "local",
    title: "Local Region",
    icon: "📍",
    description: "Use your detected location",
  },

  // AFRICA
  { id: "northAfrica", title: "North Africa", icon: "🌍" },
  { id: "westAfrica", title: "West Africa", icon: "🌍" },
  { id: "eastAfrica", title: "East Africa", icon: "🌍" },
  { id: "centralAfrica", title: "Central Africa", icon: "🌍" },
  { id: "southernAfrica", title: "Southern Africa", icon: "🌍" },

  // AMERICAS
  { id: "northAmerica", title: "North America", icon: "🌎" },
  { id: "centralAmerica", title: "Central America", icon: "🌎" },
  { id: "caribbean", title: "Caribbean", icon: "🏝️" },
  { id: "southAmerica", title: "South America", icon: "🌎" },

  // EUROPE
  { id: "westernEurope", title: "Western Europe", icon: "🇪🇺" },
  { id: "easternEurope", title: "Eastern Europe", icon: "🇪🇺" },
  { id: "northernEurope", title: "Northern Europe", icon: "🇪🇺" },
  { id: "southernEurope", title: "Southern Europe", icon: "🇪🇺" },

  // ASIA
  { id: "middleEast", title: "Middle East", icon: "🕌" },
  { id: "southAsia", title: "South Asia", icon: "🌏" },
  { id: "eastAsia", title: "East Asia", icon: "🌏" },
  { id: "southeastAsia", title: "Southeast Asia", icon: "🌏" },
  { id: "centralAsia", title: "Central Asia", icon: "🌏" },

  // OCEANIA
  {
    id: "australiaNewZealand",
    title: "Australia & New Zealand",
    icon: "🦘",
  },
  { id: "pacificIslands", title: "Pacific Islands", icon: "🌊" },
];

const normalizeCode = (code) =>
  String(code ?? "").trim().toUpperCase();

const normalizeRegionKey = (value) =>
  String(value ?? "")
    .trim()
    .toLowerCase()
    .replace(/[\s_-]+/g, "");

const getRegionCodes = (regionData) => {
  if (Array.isArray(regionData)) {
    return regionData;
  }

  if (Array.isArray(regionData?.countries)) {
    return regionData.countries;
  }

  if (Array.isArray(regionData?.codes)) {
    return regionData.codes;
  }

  return [];
};

export default function CountrySelectorModal({
  visible,
  onClose,
  onSelect,
  countries = [],
  userCountryCode,
  COUNTRY_CONTINENTS = {},
}) {
  const { width, height } = useWindowDimensions();
  const insets = useSafeAreaInsets();

  const [selectedRegion, setSelectedRegion] = useState(null);

  const translateY = useRef(new Animated.Value(height)).current;
  const backdropOpacity = useRef(new Animated.Value(0)).current;

  const isClosingRef = useRef(false);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  const sheetHeight = Math.min(height * 0.88, 850);

  // ---------------------------------------------
  // REGION COUNTRY LOOKUP
  // Uses the existing COUNTRY_CONTINENTS + countries.
  // ---------------------------------------------

  const regionCountryMap = useMemo(() => {
    const map = {};

    const mapping = COUNTRY_CONTINENTS || {};
    const availableCountries = countries || [];

    REGIONS.forEach((region) => {
      if (region.id === "local") {
        map[region.id] = userCountryCode
          ? availableCountries.filter(
              (country) =>
                normalizeCode(country.code) ===
                normalizeCode(userCountryCode)
            )
          : [];

        return;
      }

      // First try the exact region ID.
      let regionData = mapping[region.id];

      // Also support a mapping keyed by the region title.
      if (regionData === undefined) {
        const matchingKey = Object.keys(mapping).find(
          (key) =>
            normalizeRegionKey(key) ===
              normalizeRegionKey(region.id) ||
            normalizeRegionKey(key) ===
              normalizeRegionKey(region.title)
        );

        if (matchingKey) {
          regionData = mapping[matchingKey];
        }
      }

      const codes = getRegionCodes(regionData);

      const normalizedCodes = new Set(
        codes.map((item) => {
          // Supports either country-code strings or country objects.
          if (typeof item === "object" && item !== null) {
            return normalizeCode(item.code);
          }

          return normalizeCode(item);
        })
      );

      map[region.id] = availableCountries.filter((country) =>
        normalizedCodes.has(normalizeCode(country.code))
      );
    });

    return map;
  }, [countries, COUNTRY_CONTINENTS, userCountryCode]);

  const regionCountries = useMemo(() => {
    if (!selectedRegion) return [];

    return regionCountryMap[selectedRegion] || [];
  }, [selectedRegion, regionCountryMap]);

  const selectedRegionTitle = useMemo(() => {
    return (
      REGIONS.find((region) => region.id === selectedRegion)?.title ||
      ""
    );
  }, [selectedRegion]);

  // ---------------------------------------------
  // OPEN / CLOSE ANIMATION
  // ---------------------------------------------

  useEffect(() => {
    if (visible) {
      isClosingRef.current = false;
      setSelectedRegion(null);

      translateY.setValue(sheetHeight);
      backdropOpacity.setValue(0);

      Animated.parallel([
        Animated.timing(translateY, {
          toValue: 0,
          duration: 380,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 280,
          useNativeDriver: true,
        }),
      ]).start();
    } else {
      translateY.setValue(sheetHeight);
      backdropOpacity.setValue(0);
      isClosingRef.current = false;
      setSelectedRegion(null);
    }
  }, [visible, sheetHeight, translateY, backdropOpacity]);

  const closeModal = useCallback(() => {
    if (isClosingRef.current) return;

    isClosingRef.current = true;

    Animated.parallel([
      Animated.timing(translateY, {
        toValue: sheetHeight,
        duration: 260,
        easing: Easing.in(Easing.cubic),
        useNativeDriver: true,
      }),
      Animated.timing(backdropOpacity, {
        toValue: 0,
        duration: 220,
        useNativeDriver: true,
      }),
    ]).start(({ finished }) => {
      if (finished) {
        setSelectedRegion(null);
        isClosingRef.current = false;
        onCloseRef.current?.();
      }
    });
  }, [sheetHeight, translateY, backdropOpacity]);

  // ---------------------------------------------
  // HEADER-ONLY SWIPE TO DISMISS
  // ---------------------------------------------

  const headerPanResponder = useMemo(
    () =>
      PanResponder.create({
        onStartShouldSetPanResponder: () => false,

        onMoveShouldSetPanResponder: (_, gesture) => {
          const isVertical =
            Math.abs(gesture.dy) > Math.abs(gesture.dx);

          return isVertical && gesture.dy > 7;
        },

        onPanResponderMove: (_, gesture) => {
          if (gesture.dy > 0) {
            translateY.setValue(gesture.dy);
          }
        },

        onPanResponderRelease: (_, gesture) => {
          const shouldClose =
            gesture.dy > sheetHeight * 0.18 ||
            gesture.vy > 0.85;

          if (shouldClose) {
            closeModal();
          } else {
            Animated.spring(translateY, {
              toValue: 0,
              damping: 25,
              stiffness: 220,
              mass: 0.8,
              useNativeDriver: true,
            }).start();
          }
        },

        onPanResponderTerminate: () => {
          Animated.spring(translateY, {
            toValue: 0,
            damping: 25,
            stiffness: 220,
            useNativeDriver: true,
          }).start();
        },

        onPanResponderTerminationRequest: () => true,
      }),
    [translateY, sheetHeight, closeModal]
  );

  // ---------------------------------------------
  // REGION SELECTION
  // ---------------------------------------------

  const handleRegionPress = useCallback(
    (region) => {
      if (region.id === "local") {
        if (userCountryCode) {
          onSelect(userCountryCode);
        }

        closeModal();
        return;
      }

      setSelectedRegion(region.id);
    },
    [userCountryCode, onSelect, closeModal]
  );

  const handleCountryPress = useCallback(
    (country) => {
      onSelect(country.code);
      closeModal();
    },
    [onSelect, closeModal]
  );

  // ---------------------------------------------
  // REGION CARD
  // Displays the actual country count per region.
  // ---------------------------------------------

  const renderRegion = ({ item }) => {
    const countryCount =
      regionCountryMap[item.id]?.length || 0;

    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => handleRegionPress(item)}
        style={{
          width: "31.5%",
          minHeight: width * 0.29,
          marginBottom: 12,
          borderRadius: 16,
          backgroundColor: "#11110F",
          borderWidth: 1,
          borderColor: "rgba(232,185,90,0.15)",
          justifyContent: "center",
          alignItems: "center",
          paddingHorizontal: 7,
          paddingVertical: 15,
        }}
      >
        <Text
          style={{
            fontSize: width / 18,
            marginBottom: 9,
          }}
        >
          {item.icon}
        </Text>

        <Text
          style={{
            color: "#F3F0E8",
            fontSize: width / 43,
            fontWeight: "800",
            textAlign: "center",
            letterSpacing: 0.15,
          }}
          numberOfLines={2}
        >
          {item.title}
        </Text>

        <Text
          style={{
            color: "#B18A43",
            fontSize: width / 49,
            fontWeight: "800",
            marginTop: 7,
            letterSpacing: 0.5,
          }}
        >
          {item.id === "local"
            ? "YOUR LOCATION"
            : `${countryCount} COUNTRIES`}
        </Text>
      </TouchableOpacity>
    );
  };

  // ---------------------------------------------
  // COUNTRY CARD
  // ---------------------------------------------

  const renderCountry = ({ item }) => {
    return (
      <TouchableOpacity
        activeOpacity={0.75}
        onPress={() => handleCountryPress(item)}
        style={{
          width: "31.5%",
          aspectRatio: 0.96,
          marginBottom: 12,
          borderRadius: 15,
          backgroundColor: "#11110F",
          borderWidth: 1,
          borderColor: "rgba(255,255,255,0.075)",
          paddingHorizontal: 7,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontSize: width / 19,
          }}
        >
          {item.flag}
        </Text>

        <Text
          numberOfLines={2}
          style={{
            color: "#F0EEE9",
            fontSize: width / 44,
            textAlign: "center",
            marginTop: 9,
            fontWeight: "700",
          }}
        >
          {item.name}
        </Text>
      </TouchableOpacity>
    );
  };

  // ---------------------------------------------
  // EMPTY COUNTRY STATE
  // ---------------------------------------------

  const renderEmptyCountries = () => (
    <View
      style={{
        flex: 1,
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 25,
        paddingBottom: 50,
      }}
    >
      <Ionicons
        name="globe-outline"
        size={38}
        color="#B18A43"
      />

      <Text
        style={{
          color: "#F2E8D2",
          fontSize: 14,
          fontWeight: "800",
          marginTop: 15,
        }}
      >
        No countries available
      </Text>

      <Text
        style={{
          color: "#858178",
          fontSize: 11,
          textAlign: "center",
          marginTop: 7,
          lineHeight: 17,
        }}
      >
        There are currently no countries assigned to this region.
      </Text>
    </View>
  );

  // ---------------------------------------------
  // RENDER
  // ---------------------------------------------

  return (
    <Modal
      visible={visible}
      transparent
      animationType="none"
      statusBarTranslucent
      onRequestClose={closeModal}
    >
      <View
        style={{
          flex: 1,
          justifyContent: "flex-end",
          backgroundColor: "transparent",
        }}
      >
        {/* BACKDROP */}

        <Animated.View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "#000",
            opacity: backdropOpacity.interpolate({
              inputRange: [0, 1],
              outputRange: [0, 0.78],
            }),
          }}
        />

        <Pressable
          onPress={closeModal}
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
          }}
        />

        {/* BOTTOM SHEET */}

        <Animated.View
          style={{
            width: "100%",
            height: sheetHeight,
            backgroundColor: "#090909",
            borderTopLeftRadius: 27,
            borderTopRightRadius: 27,
            // borderWidth: 1,
            // borderBottomWidth: 0,
            // borderColor: "rgba(232,185,90,0.22)",
            overflow: "hidden",
            transform: [{ translateY }],
          }}
        >
          <LinearGradient
            pointerEvents="none"
            colors={[
              "rgba(232,185,90,0.13)",
              "rgba(232,185,90,0.025)",
              "transparent",
            ]}
            locations={[0, 0.4, 1]}
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              height: 125,
            }}
          />

          <View
            style={{
              flex: 1,
              paddingTop: 9,
              paddingHorizontal: 19,
              paddingBottom: Math.max(insets.bottom, 12) + 12,
            }}
          >
            {/* DRAG HANDLE + HEADER */}

            <View
              {...headerPanResponder.panHandlers}
              style={{
                paddingBottom: 19,
              }}
            >
              <View
                style={{
                  width: 39,
                  height: 4,
                  borderRadius: 5,
                  backgroundColor: "rgba(255,255,255,0.25)",
                  alignSelf: "center",
                  marginBottom: 19,
                }}
              />

              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "center",
                  minHeight: 37,
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    left: 0,
                    right: 0,
                    alignItems: "center",
                  }}
                  pointerEvents="none"
                >
                  <Text
                    style={{
                      color: "#F4F0E7",
                      fontSize: width / 27,
                      fontWeight: "900",
                      letterSpacing: 0.7,
                    }}
                  >
                    {selectedRegion
                      ? "CHOOSE COUNTRY"
                      : "CHOOSE REGION"}
                  </Text>
                </View>

                <View style={{ flex: 1 }} />

                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={closeModal}
                  hitSlop={10}
                  style={{
                    width: 34,
                    height: 34,
                    borderRadius: 17,
                    alignItems: "center",
                    justifyContent: "center",
                    backgroundColor: "rgba(255,255,255,0.055)",
                    borderWidth: 1,
                    borderColor: "rgba(255,255,255,0.09)",
                  }}
                >
                  <Ionicons
                    name="close"
                    size={19}
                    color="#E8B95A"
                  />
                </TouchableOpacity>
              </View>

              <Text
                style={{
                  color: "#858178",
                  textAlign: "center",
                  marginTop: 7,
                  fontSize: width / 38,
                  letterSpacing: 0.15,
                }}
              >
                Discover talent from around the world
              </Text>
            </View>

            {/* BACK TO REGIONS + SELECTED REGION COUNT */}

            {selectedRegion && (
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  justifyContent: "space-between",
                  marginBottom: 15,
                  paddingBottom: 12,
                  borderBottomWidth: 1,
                  borderBottomColor: "rgba(255,255,255,0.07)",
                }}
              >
                <TouchableOpacity
                  activeOpacity={0.7}
                  onPress={() => setSelectedRegion(null)}
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    paddingVertical: 5,
                  }}
                >
                  <Ionicons
                    name="chevron-back"
                    size={18}
                    color="#E8B95A"
                  />

                  <Text
                    style={{
                      color: "#E8B95A",
                      marginLeft: 4,
                      fontSize: 11,
                      fontWeight: "800",
                      letterSpacing: 0.3,
                    }}
                  >
                    ALL REGIONS
                  </Text>
                </TouchableOpacity>

                <View
                  style={{
                    alignItems: "flex-end",
                  }}
                >
                  <Text
                    style={{
                      color: "#F2E8D2",
                      fontSize: 10,
                      fontWeight: "900",
                      letterSpacing: 0.5,
                    }}
                  >
                    {selectedRegionTitle.toUpperCase()}
                  </Text>

                  <Text
                    style={{
                      color: "#B18A43",
                      fontSize: 10,
                      fontWeight: "800",
                      marginTop: 3,
                    }}
                  >
                    {regionCountries.length} COUNTRIES
                  </Text>
                </View>
              </View>
            )}

            {/* SCROLLABLE CONTENT */}

            <FlatList
              key={selectedRegion || "regions-grid"}
              style={{ flex: 1 }}
              data={
                selectedRegion
                  ? regionCountries
                  : REGIONS
              }
              keyExtractor={(item) =>
                item.code || item.id
              }
              renderItem={
                selectedRegion
                  ? renderCountry
                  : renderRegion
              }
              numColumns={3}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{
                paddingTop: 3,
                paddingBottom: 24 + insets.bottom,
                flexGrow:
                  selectedRegion && regionCountries.length === 0
                    ? 1
                    : 0,
              }}
              columnWrapperStyle={{
                justifyContent: "space-between",
              }}
              ListEmptyComponent={
                selectedRegion
                  ? renderEmptyCountries
                  : null
              }
            />
          </View>
        </Animated.View>
      </View>
    </Modal>
  );
}