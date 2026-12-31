
import React, { useState } from "react";
import { View, Text, Pressable } from "react-native";
import { useGlobalContext } from "../../context/GlobalProvider";
import { countries, COUNTRY_CONTINENTS } from "../../utilities/TypeData";
import CountrySelectorModal from "../modal/countrySelectorModal";
import { Ionicons, MaterialCommunityIcons } from "@expo/vector-icons";
import CountryFlag from "../common/CountryFlag";
import TalentPickerModal from "../modal/TalentPickerModal";

export default function Header({
  selectedTab,
  setSelectedTab,
  selectedTalent,
  setSelectedTalent,
}) {
  const {
    globalSelectedRegion,
    userCountryCode,
    setGlobalSelectedRegion,
    scale,
  } = useGlobalContext();

  const [open, setOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [talentPickerVisible, setTalentPickerVisible] = useState(false);

  const options = {
    spotlights: {
      label: "Spotlights",
      icon: "star-four-points-outline",
      activeIcon: "star-four-points",
      description: "Discover featured talent",
    },
   
    arenas: {
      label: "Arenas",
      icon: "stadium-outline",
      activeIcon: "stadium",
      description: "Explore talent arenas",
    },
    stages: {
      label: "Stages",
      icon: "trophy-outline",
      activeIcon: "trophy",
      description: "Discover talent stages",
    },
   
  };

  const selected = options[selectedTab] || options.stages;

  const selectTab = (tab) => {
    setSelectedTab(tab);
    setMenuOpen(false);
  };

  const countryCode = globalSelectedRegion || "GL";

  const selectedTalentLabel = selectedTalent || "All talents";

  return (
    <>
      <View
        className="w-full self-center"
        style={{
          marginTop: scale(5),
          marginBottom: scale(10),
          paddingHorizontal: scale(2),
          zIndex: 20,
        }}
      >
        {/* TOP ROW */}
        <View
          className="flex-row items-center justify-between"
          style={{
            height: scale(34),
            marginBottom: scale(10),
          }}
        >
          {/* DISCOVER */}
          <View className="flex-row items-center">
            <Text
              style={{
                color: "#F5F5F2",
                fontSize: scale(22),
                lineHeight: scale(22),
                fontWeight: "900",
                letterSpacing: scale(0.8),
              }}
            >
              DISCOVER
            </Text>

            {/* <Ionicons
              name="globe-outline"
              size={scale(18)}
              color="#E8B95A"
              style={{ marginLeft: scale(6) }}
            /> */}
          </View>

          {/* COUNTRY SELECTOR */}
          <Pressable
            onPress={() => setOpen(true)}
            style={{
              height: scale(32),
              paddingHorizontal: scale(9),
              borderRadius: scale(10),
              // backgroundColor: "#171717",
              // borderWidth: 1,
              // borderColor: "rgba(255,255,255,0.055)",
              flexDirection: "row",
              alignItems: "center",
            }}
          >
            {/* <CountryFlag
              code={globalSelectedRegion}
              size={scale(17)}
            /> */}

            <Text
              numberOfLines={1}
              style={{
                marginLeft: scale(7),
                color: "#EDEDE9",
                fontSize: scale(16),
                fontWeight: "800",
                letterSpacing: scale(0.35),
              }}
            >
            {countries.find(c => c.code === countryCode)?.flag}  {' '}
            </Text>
            <Text
              numberOfLines={1}
              style={{
                marginLeft: scale(7),
                color: "#EDEDE9",
                fontSize: scale(12),
                fontWeight: "800",
                letterSpacing: scale(0.35),
                maxWidth : "60%"
                // flex:1
              }}
            >
            {countries.find(c => c.code === countryCode)?.name}  {' '}
            </Text>

            <MaterialCommunityIcons
              name="chevron-down"
              size={scale(21)}
              color="rgba(255,255,255,0.55)"
              style={{ marginLeft: scale(8) }}
            />
          </Pressable>
        </View>

        {/* BOTTOM ROW */}
        <View
          className="flex-row items-center"
          style={{
            height: scale(39),
            gap: scale(8),
          }}
        >
          {/* CONTENT TYPE DROPDOWN */}
          <Pressable
            onPress={() => setMenuOpen((previous) => !previous)}
            className="flex-1 flex-row items-center"
            style={{
              height: scale(39),
              paddingHorizontal: scale(11),
              borderRadius: scale(11),
              backgroundColor: menuOpen ? "#1D1A14" : "#171717",
              borderWidth: 1,
              borderColor: menuOpen
                ? "rgba(232,185,90,0.25)"
                : "rgba(255,255,255,0.055)",
            }}
          >
            <MaterialCommunityIcons
              name={selected.activeIcon}
              size={scale(17)}
              color="#E8B95A"
            />

            <Text
              numberOfLines={1}
              style={{
                flex: 1,
                marginLeft: scale(8),
                color: "#F2E8D2",
                fontSize: scale(11),
                fontWeight: "700",
                letterSpacing: scale(0.8),
              }}
              className = "uppercase"
            >
              {selected.label}
            </Text>

            <MaterialCommunityIcons
              name={menuOpen ? "chevron-up" : "chevron-down"}
              size={scale(18)}
              color="rgba(255,255,255,0.55)"
            />
          </Pressable>

          {/* TALENT SELECTOR */}
            <Pressable
              onPress={() => setTalentPickerVisible(true)}
              style={{
                height: scale(39),
                minWidth: scale(112),
                width: scale(155),
                paddingHorizontal: scale(11),
                borderRadius: scale(11),
                backgroundColor: "#171717",
                borderWidth: 1,
                borderColor: selectedTalent
                  ? "rgba(232,185,90,0.24)"
                  : "rgba(255,255,255,0.055)",
                flexDirection: "row",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <MaterialCommunityIcons
                name="tune-variant"
                size={scale(16)}
                color="#E8B95A"
              />

              <Text
                numberOfLines={1}
                style={{
                  flex: 1,
                  marginLeft: scale(7),
                  color: selectedTalent ? "#F2D28D" : "#EDEDE9",
                  fontSize: scale(10),
                  fontWeight: "700",
                  letterSpacing: 0.4,
                }}
                className="uppercase"
              >
                {selectedTalentLabel}
              </Text>

              {selectedTalent ? (
                <Pressable
                  onPress={(event) => {
                    event.stopPropagation?.();
                    setSelectedTalent(null);
                  }}
                  hitSlop={8}
                  style={{
                    width: scale(23),
                    height: scale(23),
                    alignItems: "center",
                    justifyContent: "center",
                    marginRight: scale(2),
                  }}
                >
                  <MaterialCommunityIcons
                    name="close-circle"
                    size={scale(16)}
                    color="#E8B95A"
                  />
                </Pressable>
              ) : (
                <MaterialCommunityIcons
                  name="chevron-down"
                  size={scale(17)}
                  color="rgba(255,255,255,0.48)"
                  style={{ marginLeft: scale(3) }}
                />
              )}
            </Pressable>
        </View>

        {/* CONTENT TYPE MENU */}
        {menuOpen && (
          <View
            style={{
              position: "absolute",
              top: scale(95),
              left: scale(2),
              width: "58%",
              padding: scale(5),
              borderRadius: scale(13),
              backgroundColor: "#11100D",
              borderWidth: 1,
              borderColor: "rgba(232,185,90,0.22)",
              shadowColor: "#000",
              shadowOpacity: 0.6,
              shadowRadius: 16,
              shadowOffset: { width: 0, height: 7 },
              elevation: 15,
              zIndex: 1000,
            }}
          >
            {Object.entries(options).map(([key, option]) => {
              const isSelected = selectedTab === key;

              return (
                <Pressable
                  key={key}
                  onPress={() => selectTab(key)}
                  style={{
                    minHeight: scale(48),
                    paddingHorizontal: scale(10),
                    borderRadius: scale(9),
                    flexDirection: "row",
                    alignItems: "center",
                    backgroundColor: isSelected
                      ? "rgba(232,185,90,0.10)"
                      : "transparent",
                  }}
                >
                  <MaterialCommunityIcons
                    name={isSelected ? option.activeIcon : option.icon}
                    size={scale(19)}
                    color={
                      isSelected
                        ? "#E8B95A"
                        : "rgba(255,255,255,0.58)"
                    }
                  />

                  <View style={{ flex: 1, marginLeft: scale(10) }}>
                    <Text
                      style={{
                        color: isSelected ? "#F2D28D" : "#EDEDE9",
                        fontSize: scale(9),
                        fontWeight: "800",
                      }}
                      className = "uppercase"
                    >
                      {option.label}
                    </Text>

                    <Text
                      style={{
                        marginTop: scale(2),
                        color: "rgba(255,255,255,0.40)",
                        fontSize: scale(9),
                        fontWeight: "500",
                      }}
                    >
                      {option.description}
                    </Text>
                  </View>

                  {isSelected && (
                    <MaterialCommunityIcons
                      name="check"
                      size={scale(17)}
                      color="#E8B95A"
                    />
                  )}
                </Pressable>
              );
            })}
          </View>
        )}
      </View>

      {/* COUNTRY MODAL */}
      <CountrySelectorModal
        visible={open}
        onClose={() => setOpen(false)}
        onSelect={(code) => setGlobalSelectedRegion(code)}
        countries={countries}
        userCountryCode={userCountryCode}
        COUNTRY_CONTINENTS={COUNTRY_CONTINENTS}
      />

      {/* TALENT PICKER */}
      <TalentPickerModal
        visible={talentPickerVisible}
        onClose={() => setTalentPickerVisible(false)}
        selectedTalent={selectedTalent}
        onSelectTalent={(talent) => {
          setSelectedTalent(talent);
          setTalentPickerVisible(false);
        }}
        onSelectAll={() => {
          setSelectedTalent(null);
          setTalentPickerVisible(false);
        }}
      />
    </>
  );
}
