import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  Pressable,
  FlatList,
  Dimensions,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useGlobalContext } from "../../../../../../context/GlobalProvider";
import FriendCard from "./friendCard/friendCard";
import FriendsIcon from "../../../../../svgIcons/others/friendsIcon";
import SectionTrail from "../../legacy/custom/sectionTrail";


const { width } = Dimensions.get("window");

const GOLD = "#E8B95A";
const BG = "#050505";


const Friends = ({data , title , textHeader , description1 , description2 , type}) => {
  const { userFriends,setUserFriends, scale, spacing, user } = useGlobalContext();
  const [activePage, setActivePage] = useState(0);
  const [containerWidth, setContainerWidth] = useState(0);
  const carouselWidth = width * 0.94;
  const carouselHeight = scale(396);
  const horizontalPadding = scale(0);
  const topPadding = scale(0);
  const paddingBottom = scale(0);
  const cardGap = scale(10);
  const columns = 2;
  const preferredRowHeight = scale(72);
  const [activeFriendTab, setActiveFriendTab] = useState("myFriends");
  const friendListRef = useRef(null);

  const availableHeight =
    carouselHeight -
    topPadding -
    paddingBottom;

  const rows = Math.max(
    1,
    Math.min(
      2,
      Math.floor(
        (availableHeight + cardGap) /
          (preferredRowHeight + cardGap)
      )
    )
  );

  const friendsPerPage = rows * columns;

  const cardWidth =
    (carouselWidth -
      horizontalPadding * 2 -
      cardGap) /
    columns;

  const cardHeight =
    (availableHeight -
      cardGap * (rows - 1)) /
    rows;


  // useEffect(() => {
  //   const loadFriends = async() =>  { await getUserFriends(user._id, setUserFriends) }
  //   loadFriends()
  // }, [])
  
  /*
   * --------------------------------------------------------------------------
   * FRIEND DATA
   * --------------------------------------------------------------------------
   */

  const friends = useMemo(() => {
    if (!Array.isArray(data)) {
      return [];
    }
    return data.filter(Boolean);
  }, [data]);

  const pages = useMemo(() => {
    if (!friends.length) {
      return [];
    }

    const result = [];

    for (
      let index = 0;
      index < friends.length;
      index += friendsPerPage
    ) {
      result.push(
        friends.slice(
          index,
          index + friendsPerPage
        )
      );
    }

    return result;
  }, [friends, friendsPerPage]);



  const sectionTitle = title
    // activeFriendTab === "myFriends"
    //   ? "My Friends"
    //   : activeFriendTab === "myRequests"
    //   ? "Requests Received"
    //   : "My Friends";

  const handleFriendTabChange = (tab) => {
    setActiveFriendTab(tab);
    setActivePage(0);

    requestAnimationFrame(() => {
      friendListRef.current?.scrollToOffset({
        offset: 0,
        animated: false,
      });
    });
  };

  /*
   * --------------------------------------------------------------------------
   * CAROUSEL CONTROLS
   * --------------------------------------------------------------------------
   */

  const goToFriendPage = (direction) => {
    const nextPage = activePage + direction;

    if (
      nextPage < 0 ||
      nextPage >= pages.length
    ) {
      return;
    }

    friendListRef.current?.scrollToOffset({
      offset: nextPage * carouselWidth,
      animated: true,
    });

    setActivePage(nextPage);
  };

  const totalPages = pages.length;

  if(!data.length) return null ;

  return (
    <View
      style={{
        paddingHorizontal: spacing(12),
        paddingBottom: spacing(12),
        width,
      }}
      className="justify-center items -center"
    >


      {/* =========================================
          FRIENDS COLLECTION HEADER
       ========================================= */}

 
      <View style={{
              marginBottom: spacing(20),
              paddingTop: scale(12),
              }}>

            <View
              style={{
                flexDirection: "row",
                // alignItems: "center",
                marginBottom: spacing(8),
              }}
              className = "gap-2 items-end">
             
              <Text
                style={{
                  color:  "#E8B95A",
                  fontSize: scale(14),
                  // fontWeight: "900",
                  letterSpacing: scale(0.8),
                }}
                className = "font-bold">
                {textHeader}
              </Text>
              <SectionTrail type={textHeader.toLowerCase()} />
            </View>

            <Text
              style={{
                color: "#FFFFFF",
                fontSize: scale(12),
                lineHeight: scale(20),
                fontWeight: "500",
                letterSpacing: scale(0.15),
                opacity: 0.92,
              }}
            >
              {description1}
            </Text>

      </View>


      {/* =========================================
          FRIENDS CAROUSEL
          ========================================= */}

      {pages.length > 0 ? (
        <View
          onLayout={(event) =>
            setContainerWidth(
              event.nativeEvent.layout.width
            )
          }
          style={{
            height: data.length >= 3 ?
             carouselHeight : cardHeight * Math.round(data.length / 2 + 0.2) + (Math.round(data.length / 2 + 0.2)-1) * cardGap ,
            width: carouselWidth,
            overflow: "hidden",
          }}
          className="justify-center self-center b g-[#6b3434] items-center"
        >
          {containerWidth > 0 && (
            <FlatList
              ref={friendListRef}
              data={pages}
              horizontal
              pagingEnabled
              bounces={false}
              showsHorizontalScrollIndicator={false}
              decelerationRate="fast"
              keyExtractor={(_, index) =>
                `friends-page-${index}`
              }
              getItemLayout={(_, index) => ({
                length: carouselWidth,
                offset: carouselWidth * index,
                index,
              })}
              onMomentumScrollEnd={(event) => {
                const offsetX =
                  event.nativeEvent.contentOffset.x;

                const page = Math.round(
                  offsetX / carouselWidth
                );

                setActivePage(page);
              }}
              renderItem={({ item }) => (
                <View
                  style={{
                    width: carouselWidth,
                    // height: carouselHeight,
                    paddingHorizontal:
                      horizontalPadding,
                    paddingTop: topPadding,
                    paddingBottom: paddingBottom,
                  }}
                >
                  <View
                    className="flex-1 flex-row sel f-center flex-wrap"
                    style={{
                      columnGap: cardGap,
                      rowGap: cardGap,
                      alignContent: "flex-start",
                    }}
                  >
                    {item.map((friend, index) => (
                      <FriendCard
                        key={
                          friend?._id?.toString?.() ||
                          friend?.uid ||
                          friend?.username ||
                          `friend-${index}`
                        }
                        friend={friend}
                        width={cardWidth}
                        height={cardHeight}
                        scale={scale}
                      />
                    ))}
                  </View>
                </View>
              )}
            />
          )}
        </View>
      ) : (
        <View
          className="items-center justify-center"
          style={{
            height: spacing(380),
            borderRadius: scale(17),
            backgroundColor:
              "rgba(255,255,255,0.018)",
          }}
        >
          <FriendsIcon
            size={scale(42)}
          />

          <Text
            style={{
              marginTop: spacing(9),
              color:
                "rgba(255,255,255,0.68)",
              fontSize: scale(11),
              fontWeight: "700",
              letterSpacing: scale(0.6),
            }}
          >
            NO FREINDS YET
          </Text>
        </View>
      )}

      {/* =========================================
          FRIENDS CAROUSEL PAGE CONTROLS
          ========================================= */}

   

         {/* BOTTOM PAGE INDICATOR */}
         {totalPages > 0 && (

          <View
          style={{
            width: "100%",
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginTop: spacing(16),
            paddingHorizontal: scale(5),
            borderRadius: scale(12),
          }}  >
            {/* TITLE + PAGINATION DOTS */}
            <View className="flex-row items-center flex-1">
              <Text
                style={{
                  color: "#FFFFFF",
                  fontSize: scale(13),
                  fontWeight: "700",
                  letterSpacing: scale(1.2),
                }}
              >
              {title}
              </Text>

              <View
                className="flex-row items-center"
                style={{
                  marginLeft: scale(14),
                  gap: scale(6),
                }}
              >
                {Array.from({ length: totalPages }).map((_, index) => {
                  const isActive = activePage === index;

                  return (
                    <Pressable
                      key={index}
                      onPress={() => goToPage(index - activePage)}
                      hitSlop={7}
                      style={{
                        width: isActive ? scale(8) : scale(8),
                        height: scale(8),
                        borderRadius: scale(10),
                        backgroundColor: isActive
                          ? "#E8B95A"
                          : "rgba(255,255,255,0.48)",
                      }}
                    />
                  );
                })}
              </View>
            </View>

            {/* VIEW ALL STAGES */}
            <Pressable
              onPress={() => {
                // Open your full stages list here
              }}
              hitSlop={8}
              className="flex-row items-center"
              style={{
                // paddingHorizontal: scale(11),
                paddingVertical: scale(8),
                // borderRadius: scale(20),
                // backgroundColor: "rgba(232,185,90,0.11)",
              }}
            >
              <Text
                style={{
                  color: "#E8B95A",
                  fontSize: scale(11),
                  fontWeight: "700",
                  letterSpacing: scale(0.8),
                }}
              >
                VIEW ALL
              </Text>

              <Ionicons
                name="arrow-forward"
                size={scale(13)}
                color="#E8B95A"
                style={{ marginLeft: scale(6) }}
              />
            </Pressable>
          </View>
        )}

    </View>
  );
};

export default Friends;