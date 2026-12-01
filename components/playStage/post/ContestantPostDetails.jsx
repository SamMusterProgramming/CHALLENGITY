import { Animated, View, Button, Image, Text, ImageBackground, TouchableOpacity, useWindowDimensions } from 'react-native';
import React, { useEffect, useRef, useState } from 'react';


import ChallengeAction from '../modal/ChallengeAction';

// import VoteButton from '../custom/VoteButton';


import { flagTalentPost, getPostData, getStageById, likeTalentPost, voteTalentPost } from "../../apiCalls/talents";
import VoteButton from '../custom/VoteButton';


export default function ContestantPostDetails({user,show , setOpenUserModal, width ,top ,bottom,left ,right,selectedContestant ,displayComment ,setDisplayComment,talentRoom
  ,setParticipationType  ,rank,handleRefresh, setIsExpired ,isExpired , isPlaying}) {
  const [postData , setPostData] = useState(null)
  const [isLoading , setIsLoading] = useState(true)
  const [voteTimeLaps,setVoteTimeLaps] = useState(30)
  const [isModalVisible, setIsModalVisible] = useState(false)
  const [text,setText] = useState("")
  const [action,setAction] = useState("")
  const [voted,setVoted] = useState(false)
  const {height} = useWindowDimensions()
  const [voterEntry , setVoterEntry] = useState(talentRoom.voters.find(v => v.voter_id == user._id))
  const sidebarAnimation = useRef(new Animated.Value( show ? 0 :  width )).current;
  const verticalAnimation = useRef(new Animated.Value(0)).current;


  useEffect(() => {
    Animated.timing(sidebarAnimation, {
      toValue: 
      show ? 0 :  width ,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, [show]);


  useEffect(() => {
   Animated.timing(verticalAnimation, {
     toValue: isPlaying ? bottom -20 : 0, 
     duration: 400,
     useNativeDriver: true,
   }).start();
 }, [isPlaying]);


  useEffect(() => {
   show && getPostData(selectedContestant._id,setPostData , setIsExpired)
   if(voterEntry){
   const voteDate = new Date(voterEntry.createdAt); 
   const now = new Date();
   const differenceInMilliseconds = (now - voteDate)/(1000*60*60 )
   setVoteTimeLaps(differenceInMilliseconds)
   }
  }, [show])
  
  const handleLikePost = ()=> {
    const body =
       {
        // post_id : selectedContestant._id,
        owner_id : selectedContestant.user_id,
        liker_id : user._id,
        room_id : talentRoom._id
       }
    likeTalentPost(selectedContestant._id,body,setPostData, setIsLoading ,setIsExpired)
  }


  const handleVotePost = ()=> {
   setIsModalVisible(false)
    const body =
       {
        owner_id : selectedContestant.user_id,
        voter_id : user._id,
        room_id : talentRoom._id ,
        voter_name : user.name
       }
    voteTalentPost(selectedContestant._id , body , setPostData , setVoted,  setIsExpired)
   
   //  handleRefresh()
  }

//   useEffect(() => {
//    if(isExpired) {
//       handleRefresh()
//       setIsExpired(false)
//    }
//   }, [isExpired])

  useEffect(() => {
   if(postData && voted)   {
      handleRefresh()
   }
  }, [postData , voted])

 


  useEffect(() => {
   if(voted){
      setTimeout(() => {
         setVoterEntry(talentRoom.voters.find(v => v.voter_id == user._id))
         setVoted(false)
      }, 100);
     }
  }, [talentRoom])
  

  const handleFlagPost = ()=> {
   setIsModalVisible(false)
   const body =
      {
       owner_id : selectedContestant.user_id,
       flagger_id : user._id
      }
   flagTalentPost(selectedContestant._id,body,setPostData , setIsExpired)
 }

  return (
    <>
    {show && selectedContestant && postData && !displayComment && ( 
     <>
       
         < Animated.View
             className = " absolute px-4 flex-row justify-start gap-4 items-end  "
             style={[
               {
                  // backgroundColor :"rgba(0,0,0,0.2)",
                  elevation:22,  
                  // zIndex: 3 ,
                  opacity:1,
                  width:width ,
                  bottom:bottom ,
                  left:left,
                  height:height /18,
               }
               , 
               { transform: [ { translateY: verticalAnimation }] }]}>
                         <TouchableOpacity
                                onPress={ () => {
                                           setOpenUserModal(true)
                                             }
                                         }
                                            style={{
                                            //   width : width 
                                            }}
                                            className="flex- 1  pr -2 flex-col justify-start  items-center gap-2 ">
                              <Image
                                 className = "rounded-full "
                                 source={{ uri: selectedContestant.user?.profileImage.publicUrl }}
                                 style={{
                                    width: height /15 ,
                                    height: height /15,
                                    borderWidth:  1,
                                    borderColor:  "#374151",
                                 }}
                              />
                        </TouchableOpacity>
          
                        <View
                          style ={{
                           // backgroundColor :"rgba(173, 216, 230,0.25)"
                        }}
                        className =" flex-row ml-auto flex- 1 rounded-xl justify-center items-center">
                             <VoteButton 
                                    setIsModalVisible={setIsModalVisible} width={width} height = {height/15}
                                    voteTimeLaps={voteTimeLaps} talentRoom={talentRoom} handleRefresh={handleRefresh}
                                    postData ={postData} setAction={setAction} setText={setText} user={user}
                                    voterEntry={voterEntry} selectedContestant={selectedContestant} />
                        </View>
                     
         </Animated.View>

         {isModalVisible && (  
                     <ChallengeAction text={text} action={action} isModalVisible={isModalVisible} setIsModalVisible={setIsModalVisible}
                     handleVotePost ={handleVotePost} handleFlagPost ={handleFlagPost} setParticipationType={setParticipationType}
                       />
                 )}

     </>
  )} 
</>
  )
}
