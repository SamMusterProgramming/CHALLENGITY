
import React, {
  useCallback,
  useMemo,
  useEffect,
  useRef,
  useState,
} from "react";

import {
  View,
  Animated,
  FlatList,
  useWindowDimensions,
} from "react-native";

import { useGlobalContext } from "../../../context/GlobalProvider";
import ContestantCard from "./ContestantCard";
import ContestantSelectorSheet from "./modal/ContestantSelectorSheet";
import ContestantSelectorButton from "./custom/ContestantSelectorButton";
import ContestantVoteButton from "../custom/contestantVoteButton";

export default function ContestantsDisplayer({
  contestants = [],
  stage,
  position = "T",
  selectedContestant,
  setSelectedContestant,
  voterEntry,
  show,
  setVoterEntry,
  stageId,
  isPlaying = false,
  onPress,
  actionType,
}) {
  const { width, height } = useWindowDimensions();
  const { scale, spacing } = useGlobalContext();

  // const [selectorOpen, setSelectorOpen] = useState(false);

  const flatListRef = useRef(null);

  // ------------------------------------
  // ANIMATION
  // ------------------------------------

  const contestantTranslateY = useRef(
    new Animated.Value(0)
  ).current;

  useEffect(() => {
    Animated.timing(contestantTranslateY, {
      toValue: isPlaying ? -height / 4 : 0,
      duration: 400,
      useNativeDriver: true,
    }).start();

    return () => contestantTranslateY.stopAnimation();
  }, [isPlaying, height, contestantTranslateY]);

  // ------------------------------------
  // DATA
  // ------------------------------------

  const contestantList = useMemo(
    () =>
      stage?.contestants?.length
        ? stage.contestants
        : contestants,
    [stage?.contestants, contestants]
  );

  // Identify the selected contestant by ID.
  // Do not rely on its previous ranking/index.
  const selectedContestantId =
    selectedContestant?._id?.toString();

  const currentContestantIndex = contestantList.findIndex(
    item => item._id?.toString() === selectedContestantId
  );

  const currentContestant =
    currentContestantIndex >= 0
      ? contestantList[currentContestantIndex]
      : selectedContestant || null;

  // Changes whenever the order of contestants changes.
  // This also detects in-place array reordering.
  const contestantOrderKey = contestantList
    .map(item => item._id?.toString())
    .join("|");

  // ------------------------------------
  // DIMENSIONS
  // ------------------------------------

  const cardHeight = scale(80);
  const selectorWidth = scale(70);
  const gap = scale(4);
  const cardWidth = width - selectorWidth - gap;

  const isVoted =
  voterEntry?.post_id?.toString() ===
  selectedContestant?._id?.toString();

  // ------------------------------------
  // NAVIGATION
  // ------------------------------------

  // Only update selection after the swipe has finished.
  const handleSwipeEnd = useCallback(
    event => {
      const offsetX = event.nativeEvent.contentOffset.x;
      const index = Math.round(offsetX / cardWidth);

      if (index < 0 || index >= contestantList.length) {
        return;
      }

      const contestant = contestantList[index];

      if (
        contestant?._id?.toString() !==
        selectedContestantId
      ) {
        setSelectedContestant(contestant);
      }
    },
    [
      cardWidth,
      contestantList,
      selectedContestantId,
      setSelectedContestant,
    ]
  );

  // Handle selections made outside the FlatList,
  // such as selecting a contestant from the bottom sheet.
  // Never animate to the selected contestant.
  useEffect(() => {
    if (
      currentContestantIndex < 0 ||
      !flatListRef.current
    ) {
      return;
    }

    const frame = requestAnimationFrame(() => {
      flatListRef.current?.scrollToOffset({
        offset: currentContestantIndex * cardWidth,
        animated: false,
      });
    });

    return () => cancelAnimationFrame(frame);
  }, [
    selectedContestantId,
    cardWidth,
  ]);

  const openSelector = useCallback(() => {
    setSelectorOpen(true);
  }, []);

  // ------------------------------------
  // VOTING
  // ------------------------------------

  const handleVote = useCallback(() => {
    actionType(
      !voterEntry
        ? "firstVote"
        : voterEntry?.post_id == selectedContestant?._id
          ? "removeVote"
          : "changeVote"
    );
  }, [actionType, voterEntry, selectedContestant]);

  const handleVoteSelect = useCallback(
    contestant => {
      setSelectedContestant(contestant);
      onPress?.(contestant);
    },
    [setSelectedContestant, onPress]
  );

  // ------------------------------------
  // DISPLAY
  // ------------------------------------

  if (!currentContestant || !contestantList.length) {
    return null;
  }

  const renderContestant = ({ item }) => (
    <View
      style={{
        width: cardWidth,
        height: cardHeight,
        paddingRight: gap,
      }}
    >
      <ContestantCard
        contestant={item}
        position={position}
        voterEntry={voterEntry}
        voteCount={item?.voteCount || 0}
        onVote={handleVote}
        // onOpenSelector={openSelector}
        scale={scale}
        spacing={spacing}
        // setSelectorOpen={setSelectorOpen}
      />
    </View>
  );

  return (
    <View
      pointerEvents="box-none"
      className="absolute top-4 left-0 right-0"
      style={{
        zIndex: 30,
        width,
      }}
    >
      <Animated.View
        pointerEvents="box-none"
        style={{
          transform: [
            { translateY: contestantTranslateY },
          ],
        }}
      >
        <View
          className="flex-row  items-center"
          style={{
            width: "100%",
            height: cardHeight,
            gap,
          }}
        >
          {/* SWIPEABLE CONTESTANT CARDS */}
          <View
            style={{
              width: cardWidth,
              height: "100%",
              overflow: "hidden",
            }}
          >
            <FlatList
              key={contestantOrderKey}
              ref={flatListRef}
              data={contestantList}
              renderItem={renderContestant}
              keyExtractor={item => item._id.toString()}
              horizontal
              pagingEnabled
              initialScrollIndex={
                currentContestantIndex >= 0
                  ? currentContestantIndex
                  : 0
              }
              showsHorizontalScrollIndicator={false}
              scrollEventThrottle={16}
              onMomentumScrollEnd={handleSwipeEnd}
              getItemLayout={(_, index) => ({
                length: cardWidth,
                offset: cardWidth * index,
                index,
              })}
              extraData={selectedContestantId}
            />
          </View>

          {/* CONTESTANT SELECTOR */}
          <ContestantVoteButton
            scale={scale}
            width={selectorWidth}
            height={cardHeight}
            isVoted={isVoted}
            spacing={spacing}
            onPress={handleVote}
            voterEntry={voterEntry}
            selectedContestant={selectedContestant}
          />
        </View>
      </Animated.View>

    </View>
  );
}
