
import { View, useWindowDimensions } from 'react-native'
import React, { useEffect,  useState } from 'react'
import {  router, useLocalSearchParams } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useGlobalContext } from '../context/GlobalProvider';
import { useKeepAwake } from 'expo-keep-awake';
import AuthLoadingScreen from '../components/auth/authLoadingScreen';
import { useLoading } from '../context/loadingContext';
import { getLikerEntry, getStageById, getVoterEntry, likeForContestant, toggleFavouriteStage, voteForContestant } from "../apiCalls/stages";
import CentralContestantPlayer from '../components/playStage/performances/centralContestantPlayer';
import ContestantsDisplayer from '../components/playStage/contestants/contestantsDisplayer';
import BottomContestantDisplayer from '../components/playStage/contestants/bottomContestantDisplayer';
import StageMenu from '../components/playStage/footer/stageMenu';
import SidePostData from '../components/playStage/post/sidePostData';
import PerformancePlayerSlot from '../components/playStage/performances/performancePlayerSlot';
import {
  subscribeToUploadQueue,
  UPLOAD_TYPE,
  removeUploadJob,
} from "../services/uploads";
import MyParticipation from '../components/playStage/participation/MyParticipation';
import FeedModal from '../components/playStage/feeds/feeedModal';
import { getUserTalent } from '../apiCalls/talents';
import StageActionBar from '../components/playStage/contestants/menu/StageActionBar';
import ContestantSelectorSheet from '../components/playStage/contestants/modal/ContestantSelectorSheet';


export default function PlayStage() {

const {user ,
       favouriteStages , 
       openShare,
       setFavouriteStages , 
       showActionConfirmation ,setUserTalents , scale, spacing} = useGlobalContext()

const { stage_id , selectedContestantId } =  useLocalSearchParams(); 
const [stageData , setStageData] = useState(null)
const [isLoading ,setIsLoading] = useState(true)
const [isPlaying, setIsPlaying] = useState(false);
const [isFavourite, setIsFavourite] = useState(false);

const [displayComment,setDisplayComment] = useState(false)
const [selectedContestant, setSelectedContestant] = useState(null); 
const [userParticipation, setUserParticipation] = useState(null);
const {width ,height} = useWindowDimensions()
const insets = useSafeAreaInsets();

const [voterEntry , setVoterEntry] = useState(null)
const [likerEntry , setLikerEntry] = useState(null)
const [data,setData] = useState(null)
const [selection , setSelection] = useState("stage")

const [openFeedModal,setOpenFeedModal] = useState(false)
const [refresh,setRefresh] = useState(false)

const [menuOpen, setMenuOpen] = useState(false);
const [selectorOpen, setSelectorOpen] = useState(false);

const { showLoading, hideLoading } = useLoading();

const SCREEN_HEIGHT = height - insets.top
const MENU_HEIGHT =  spacing(185) // SCREEN_HEIGHT / 4.4
const STAGE_HEIGHT = SCREEN_HEIGHT -  MENU_HEIGHT 
const CARD_DIMENSION = (STAGE_HEIGHT) / 15

useKeepAwake();

useEffect(() => {
      let isMounted = true;
      const fetchStage = async () => {
        if (!stage_id) {
          setIsLoading(false);
          return;
        }
        setIsLoading(true);
        showLoading("Stage is Loading...");
        try {
          const stageData =  await getStageById(stage_id)
          setStageData(stageData)
        } catch (error) {
          console.log("Error loading Stage:", error);
        } 
        finally {
          if (isMounted) {
            setIsLoading(false);
            hideLoading();
          }
        }
      };
  
      fetchStage();
      return () => {
        isMounted = false;
      };
}, [stage_id]);




useEffect(() => {
  const updateData = async() =>{
    const initialContestant  = selectedContestantId && stageData?.contestants?.find( contestant => contestant.user_id ===  selectedContestantId) || null
    const activeContestant =  initialContestant ||
               stageData?.contestants?.find( contestant => contestant.user_id === user._id)
            || stageData?.contestants[0] || null;
    if(!selectedContestant)  setSelectedContestant(activeContestant)
    else {
      const contestant = stageData.contestants.find( c => c._id === selectedContestant._id)
      setSelectedContestant(contestant)
    }
    const d = stageData?.contestants
    // stageData?.contestants.forEach((p , index) => {
    //     d.push({...p,rank:index + 1})
    // })
    setData([...stageData?.contestants])  
    const parti = d.find (p => p.user_id === user._id) || null
    setUserParticipation(parti)
  
    const voter = await getVoterEntry(stage_id , user._id)
    setVoterEntry(voter)
  
    const liker = await getLikerEntry(stage_id , user._id)
    setLikerEntry(liker)
  
    const isFavourite = favouriteStages.some(f => f._id.toString() === stageData._id.toString())  
    setIsFavourite(isFavourite)
    
    setIsLoading(false);
    }
  if(!stageData) return ; 
  updateData()
}, [stageData ])


useEffect(() => {
  if(!refresh) return ; 
  const updateData =  async() => {
    try {
      const stageData =  await getStageById(stage_id)
      setStageData(stageData)
    } catch (error) {
      console.log("Error loading Stage:", error);
    } 
    finally {
      setTimeout(() => {
        setRefresh(false)
      }, 1000);
    }
  }
  updateData()
}, [refresh])


useEffect(() => {
    if(!stageData) return ;
    const isFavourite = favouriteStages.some(f => f._id.toString() === stageData._id.toString())  
    setIsFavourite(isFavourite)
}, [favouriteStages])


//******************************handle actions , participation , resign .....  */


const toggleFavourite  = async() => {
  await toggleFavouriteStage(user._id,{stage_id:stageData._id},setFavouriteStages)
}

const handleVote = async(contestant = selectedContestant)=> {
  try {

    if (!stage_id || !contestant?._id) {
      console.log("Missing stageId or contestant ID");
      return;
    }

    await voteForContestant(
      stage_id,
      contestant._id , setStageData
    );
   
  } catch (error) {
    console.error("Vote error:", error);
  }
};

const handleLike = async()=> {
  try {

    if (!stage_id || !selectedContestant?._id) {
      console.log("Missing stageId or contestant ID");
      return;
    }

    const res = await likeForContestant(
      stage_id,
      user._id,
      selectedContestant._id
    );
    const isliked = res?.isLiked

    setLikerEntry((prev) => {
      if (isliked) {
        // ADD THE SELECTED CONTESTANT
        return [
          ...prev,
          selectedContestant,
        ];
      }
      // REMOVE THE SELECTED CONTESTANT
      return prev.filter(
        (item) => item._id !== selectedContestant._id
      );
    });

    setStageData(prevStage => ({
      ...prevStage,
      contestants: prevStage.contestants.map(contestant => {
       if( String(contestant._id) === String(selectedContestant._id) ) {
        if (isliked) {
          return {
            ...contestant,
            likeCount: (contestant.likeCount || 0) + 1,
          };
        }
        else  {
          return {
            ...contestant,
            likeCount: Math.max(0, (contestant.voteCount || 0) - 1),
          };
        }}
        else return contestant
      }),
    }));
    
    // setVoterEntry(res);
   
  } catch (error) {
    console.error("Vote error:", error);
  }
};

const handleShare = () =>{
  if(!selectedContestant || !stageData) return ;
    openShare({
        category:"stage",
        type: "shared_performance",
        _id:    stageData?._id || null,
        name:   stageData?.name,
        region: stageData?.region,
        talent: stageData?.talentType,
        ownerId: selectedContestant?.user_id ,
        postId : selectedContestant._id
      })
}

const confirmations = {
  addFavourite: {
    message: "Are you sure you want to add the contest to your favourite list",
    onConfirm: toggleFavourite,
  },
  removeFavourite: {
    message: "Are you sure you want to remove the contest from your favourite list",
    onConfirm: toggleFavourite,
  },
  firstVote : {
    message: `Are you sure you want to cast your vote for ${selectedContestant?.user?.name}`,
    onConfirm: handleVote,
  },
  removeVote : {
    message: `Are you sure you want to remove your vote for ${selectedContestant?.user?.name}`,
    onConfirm: handleVote,
  },
  changeVote : {
    message: `Are you sure you want to change and cast your vote for ${selectedContestant?.user?.name}`,
    onConfirm: handleVote,
  }
};

const actionType = (type) => {
  const confirmation = confirmations[type];
  if (!confirmation) return;
  // setIsPlaying(false)
  showActionConfirmation({
    title: "Confirm Action",
    message: confirmation.message,
    confirmText: "CONFIRM",
    cancelText: "CANCEL",
    onConfirm: confirmation.onConfirm,
  });
};

// menu action
const menuActionType = {
  contestantSelector: () => setSelectorOpen(true),
  myParticipation: () => {
            setSelection("participation")
            setMenuOpen(false)
          },
  backToStage: () => {
              setSelection("stage")
              setMenuOpen(false)
            },
  favouriteAction: () =>   (!isFavourite)? actionType("addFavourite"):actionType("removeFavourite"),  
  shareStage: () => handleShare(),
  refreshStage: () => setRefresh(true),
  close: () => router.back(),
};

const handleMenuAction = (type) => {
  menuActionType[type]?.();
};

useEffect(() => {
  let mounted = true;
  const unsubscribe = subscribeToUploadQueue(
    async ({ event, job, result, error }) => {
      // Only handle stage-performance uploads.
      if (job?.type !== UPLOAD_TYPE.STAGE_PERFORMANCE) {
        return;
      }
      // UPLOAD COMPLETED
      if (event === "job_completed") {
        const updatedStage = result ?? job.result;
        if (!updatedStage) {
          console.warn(
            "Stage upload completed without returning updated stage."
          );
          hideLoading();
          return;
        }
        if (!mounted) return;
        // Update the complete stage.
        setStageData(updatedStage);
        const contestants = updatedStage.contestants ?? [];
        const rankedContestants = contestants.map(
          (contestant, index) => ({
            ...contestant,
            rank: index + 1,
          })
        );
        const myContestant = rankedContestants.find( c => c.user_id == user._id) 
        if(myContestant) {
           setSelectedContestant(myContestant)
        }
        setData(rankedContestants);
        getUserTalent(user._id, setUserTalents)
        // Update current user's participation.
        const myParticipation = contestants.find(
          contestant =>
            String(
              contestant.user_id?._id ?? contestant.user_id
            ) === String(user._id)
        );

        setUserParticipation(myParticipation ?? null);
        // Keep the selected contestant synchronized.
        setSelectedContestant(prev => {
          const currentSelected = rankedContestants.find(
            contestant =>
              String(contestant._id) === String(prev?._id)
          );
          return (
            currentSelected ??
            myParticipation ??
            rankedContestants[0] ??
            null
          );
        });
        hideLoading();
        // The result has now been consumed.
        // Remove the completed job and its persistent files.
        try {
          await removeUploadJob(job.id);
        } catch (cleanupError) {
          console.error(
            "Failed to remove completed stage upload:",
            cleanupError
          );
        }
        return;
      }
      // UPLOAD FAILED
      if (event === "job_failed") {
        console.error(
          "Stage performance upload failed:",
          error ?? job.error
        );

        if (mounted) {
          hideLoading();
        }
        return;
      }
      // UPLOAD CANCELLED
      if (event === "job_cancelled") {
        if (mounted) {
          hideLoading();
        }
      }
    }
  );

  return () => {
    mounted = false;
    unsubscribe();
  };
}, [stage_id, user._id]);

useEffect(() => {
  if(isPlaying) setMenuOpen(false)
}, [isPlaying])



if (isLoading ) {
  return  <AuthLoadingScreen />
}


return (
  <View
    style={{ paddingTop: insets.top }}
    className="flex-1 min-w-[100vw] min-h-full flex-row justify-center items-center bg-[#000000]"
  >
    {selection === "participation" ? (
      <MyParticipation
        actionType={actionType}
        onClose = {() => setSelection("stage")}
        stage={stageData}
        setStage = {setStageData}
        user={user}
        setSelectedContestant={setSelectedContestant}
        PlayerSlot={PerformancePlayerSlot}
        userPerformances = {userParticipation?.performances || []}
        height={height - insets.top}
        setIsPlaying={setIsPlaying}
        isPlaying={isPlaying}
        setSelection = {setSelection}
      />
    ) : (
      <View className="flex-1 w-full h-full flex-row justify-center items-center bg-black">
        {selectedContestant && (
          <View className="w-[100vw] h-full flex-col justify-center items-center">
           
            <CentralContestantPlayer
              key={selectedContestant?._id}
              data={selectedContestant.performances}
              setStage={setStageData}
              selectedContestant={selectedContestant}
              setSelectedContestant={setSelectedContestant}
              voterEntry={voterEntry}
              stageId={stage_id}
              setVoterEntry={setVoterEntry}
              stage={stageData}
              setIsPlaying={setIsPlaying}
              isPlaying={isPlaying}
              width={width}
              height={height - insets.top}
              user={user}
              menuOpen = {menuOpen}
            />

            <SidePostData
              user={user}
              likerEntry = {likerEntry}
              show={selectedContestant}
              displayComment={displayComment}
              setDisplayComment={setDisplayComment}
              selectedContestant={selectedContestant}
              stage={stageData}
              actionType={actionType}
              rank={selectedContestant.rank}
              handleLike={handleLike}
              handleShare = {handleShare}
              height={4 * CARD_DIMENSION}
              bottom={MENU_HEIGHT + height / 6}
              setOpenFeedModal={setOpenFeedModal}
              isPlaying={isPlaying || menuOpen}
            />

            <ContestantsDisplayer
              show={!isPlaying}
              contestants={data}
              setSelectedContestant={setSelectedContestant}
              position='T'
              selectedContestant={selectedContestant}
              voterEntry={voterEntry}
              setVoterEntry={setVoterEntry}
              isPlaying = {isPlaying}
              onPress = {handleVote}
              actionType= {actionType}
            />

             <BottomContestantDisplayer
              show={isPlaying}
              contestants={data}
              setSelectedContestant={setSelectedContestant}
              position ='B'
              selectedContestant={selectedContestant}
              voterEntry={voterEntry}
              setVoterEntry={setVoterEntry}
              isPlaying = {isPlaying}
              onPress = {handleVote}
              actionType= {actionType}
            />
          </View>
        )}

          

        {openFeedModal && (
        <FeedModal
          stage={stageData}
          setStage = {setStageData}
          selectedContestant={selectedContestant}
          user = {user}
          height={height - MENU_HEIGHT}
          onClose={() => setOpenFeedModal(false)}
        />
        )}

        </View>
      )}

       {/* BOTTOM SHEET */}
       {selectorOpen && (
        <ContestantSelectorSheet
          visible={selectorOpen}
          contestants = {data}
          selectedContestant={selectedContestant}
          voterEntry={voterEntry}
          onSelect={contestant => {
            setSelectedContestant(contestant);
            setMenuOpen(false)
            setSelection("stage")
          }}
          onVoteSelect={(contestant) => {
              setSelectedContestant(contestant);
              handleVote(contestant);
              setSelection("stage")
              setSelectorOpen(false)
          }}
          onClose={() => setSelectorOpen(false)}
        />
        )}

      <StageActionBar
          isPlaying={!menuOpen}
          isFavourite={isFavourite}
          refresh = {refresh}
          insets={insets}
          MENU_HEIGHT={MENU_HEIGHT}
          scale={scale}
          spacing={spacing}
          menuOpen = {menuOpen} 
          setMenuOpen = {setMenuOpen}
          handleMenuAction = {handleMenuAction}
        />

        {!isPlaying && (
          <StageMenu
            height={MENU_HEIGHT}
            width={width}
            actionType={actionType}
            refresh = {refresh}
            setRefresh = {setRefresh}
            selection = {selection}
            isFavourite={isFavourite}
            stage={stageData}
            setStageData={setStageData}
            setOpenParticipationModal={() => setSelection("participation")}
            menuOpen = {menuOpen} 
            setMenuOpen = {setMenuOpen}
          />
        )}

  </View>
)
}