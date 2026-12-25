import { Animated, View, useWindowDimensions } from 'react-native';
import React, { useEffect, useRef } from 'react';

// import LikeButton from '../../custom/likeButton';

import ReportButton from '../custom/reportButton';
import ShareButton from '../custom/shareButton';
import LikeButton from '../custom/likeButton';
import FeedButton from '../custom/feedButton';
import { LinearGradient } from 'expo-linear-gradient';
import { useGlobalContext } from '../../../context/GlobalProvider';

export default function SidePostData({  user,
                                        show , 
                                        likerEntry , 
                                        setOpenFeedModal, 
                                        handleShare, 
                                        bottom,
                                        selectedContestant ,
                                        stage,
                                        handleLike, 
                                        isPlaying }) {

  const {height , width} = useWindowDimensions()
  const {scale} = useGlobalContext()
  const isLiked = likerEntry?.find( id => id === selectedContestant._id) || null
  const likeCount = selectedContestant.likeCount || 0 
  const feedCount = selectedContestant.feedCount || 0 
  const sidebarAnimation = useRef(new Animated.Value( show ? 0 :  width )).current;
  const horizontalAnimation = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(horizontalAnimation, {
      toValue: isPlaying ? width + 100 : 0,
      duration: 400,
      useNativeDriver: true,
    }).start();
  }, [isPlaying, width]);

  useEffect(() => {
    Animated.timing(sidebarAnimation, {
      toValue: 
      show ? 560 :  40 ,
      duration: 700,
      useNativeDriver: true,
    }).start();
  }, [show]);
   
  if(!show || ! selectedContestant) return null ;
 
  return (
 
          <Animated.View
             className = " absolute  flex-row justify-between  items-center  "
             style={[
               {
                  opacity:1,
                  top: scale(105) ,
                  left:scale(40),
                  right : scale(40)
               }
               , 
               { transform: [{ translateX: horizontalAnimation }] }]}>
                        
                        <LinearGradient
                          pointerEvents="none"
                          colors={[
                            "rgba(0,0,0,0.25)",
                            "rgba(0,0,0,0.25)",
                            "rgba(0,0,0,0.25)",
                            "rgba(0,0,0,0.25)",
                          ]}
                          locations={[0, 0.4, 0.75, 1]}
                          start={{ x: 1, y: 0.5 }}
                          end={{ x: 0, y: 0.5 }}
                          style={{
                            position: "absolute",
                            right: 0,
                            top: 0,
                            bottom: 0,
                            width: "100%",
                            borderRadius : scale(18)
                          }}
                        />
                        <View
                        className ="flex-1 self- center flex-row px-6 rounded-md  justify-between items-center">
                           
                            <LikeButton
                               width = {width} height={height}
                               isLiked = {isLiked}
                               likeCount = {likeCount}
                               stage={stage} 
                               user={user}
                               onPress={handleLike}
                               selectedContestant={selectedContestant} />
                             <FeedButton
                               feedCount ={feedCount}
                               width = {width} height={height}
                               stage={stage} 
                               user={user}
                               onPress={()=> setOpenFeedModal(true)} 
                               selectedContestant={selectedContestant} />
                             <ShareButton
                               onPress= {handleShare}
                               stage = {stage}
                               selectedContestant ={selectedContestant}
                               width = {width} height={height}
                               user={user}
                                />
                             {/* <ReportButton
                              //  setIsModalVisible={setIsModalVisible} 
                               width={width}
                               height={height}
                              //  voteTimeLaps={voteTimeLaps} 
                               stage={stage} 
                              //  handleRefresh={handleRefresh}
                              //  postData ={postData}
                              //  setAction={setAction} 
                              //  setText={setText} user={user}
                               selectedContestant={selectedContestant} /> */}
                        </View>            
         </Animated.View>


  )
}
