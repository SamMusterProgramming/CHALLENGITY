
import React from "react";
import { View, TouchableOpacity, ActivityIndicator } from "react-native";
import { MotiView } from "moti";
import { MaterialCommunityIcons } from "@expo/vector-icons";

export default function StageActionBar({
  isPlaying,
  insets,
  MENU_HEIGHT,
  scale,
  spacing,
  handleMenuAction,
  isFavourite ,
  refresh

}) {
  const menuActions = [
    {
      key: "contestants",
      icon: ( <MaterialCommunityIcons
                    name={ "account-group"}
                    size={scale(21)}
                    color={ "#D5D7DC"
                    }
                />
        ),
      onPress: () => {
        handleMenuAction("contestantSelector")
      },
    },
    {
      key: "participation",
      icon: ( <MaterialCommunityIcons
        name={ "account-check"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => {handleMenuAction("myParticipation")},

    },
    {
      key: "back",
      icon:( <MaterialCommunityIcons
        name={ "arrow-left"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => {handleMenuAction("backToStage")},

    },
    {
      key: "favorite",
      icon: ( <MaterialCommunityIcons
        name={ "heart"}
        size={scale(21)}
        color={ isFavourite ? "pink" :"#D5D7DC" }
      />
      ),
      onPress: () => {handleMenuAction("favouriteAction")},
    },
    {
      key: "stats",
      icon: ( <MaterialCommunityIcons
        name={ "chart-box"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => {},
    },
    {
      key: "share",
      icon: ( <MaterialCommunityIcons
        name={ "share-variant"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => {handleMenuAction("shareStage")},
    },
    {
      key: "refresh",
      icon:  refresh ? (
        <ActivityIndicator
          size="small"
          color="#C0C0C0"
        />
      ) : (
        <MaterialCommunityIcons
        name={ "refresh"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => {handleMenuAction("refreshStage")},
    },
    {
      key: "close",
      icon:( <MaterialCommunityIcons
        name={ "close"}
        size={scale(21)}
        color={ "#D5D7DC"
        }
      />
      ),
      onPress: () => handleMenuAction("close"),
    },
  ];

  return (
    <MotiView
      pointerEvents={isPlaying ? "none" : "auto"}
      animate={{
        translateX: isPlaying ? scale(80) : 0,
        opacity: isPlaying ? 0 : 1,
      }}
      transition={{
        type: "timing",
        duration: 350,
      }}
      style={{
        position: "absolute",
        // top: 0 ,//, insets.top,
        bottom: MENU_HEIGHT -  spacing(1),
        right: spacing(0),
        width: scale(48),
        zIndex: 100,
        backgroundColor: "rgba(255,255,255,0.24)",
    
        // borderWidth: 1,
        // borderColor: "rgba(255,255,255,0.09)",
        paddingVertical: spacing(10),
        alignItems: "center",
        justifyContent: "center",
      }}
      className = "rounded-t-xl"
    >
      <View
        style={{
          flex: 1,
          width: "100%",
          alignItems: "center",
          justifyContent: "center",
          gap: spacing(9),
        }}
      >
        {menuActions.map((item, index) => (
          <React.Fragment key={item.key}>
            {(index === 2 || index === 6) && (
              <View
                style={{
                  width: scale(24),
                  height: 1,
                  backgroundColor: "rgba(0,0,0,0.93)",
                }}
              />
            )}

            <TouchableOpacity
              activeOpacity={0.65}
              onPress={item.onPress}
              accessibilityRole="button"
              accessibilityLabel={item.key}
              style={{
                width: scale(38),
                height: scale(38),
                borderRadius: scale(8),
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: "rgba(0,0,0,0.94)",
                borderWidth: 1,
                borderColor: "rgba(255,255,255,0.055)",
              }}
            >
                {item.icon}
              {/* <MaterialCommunityIcons
                name={item.icon}
                size={scale(21)}
                color={
                  item.key === "favorite"
                    ? "#C47B45"
                    : item.key === "close"
                      ? "#D47B76"
                      : "#D5D7DC"
                }
              /> */}
            </TouchableOpacity>
          </React.Fragment>
        ))}
      </View>
    </MotiView>
  );
}
