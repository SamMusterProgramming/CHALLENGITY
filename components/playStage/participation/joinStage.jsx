import { View, Text, TouchableOpacity, Image, StyleSheet, Platform, Dimensions, Alert } from 'react-native'
import React, { useEffect, useRef, useState } from 'react'
import { useGlobalContext } from '../../../context/GlobalProvider';
import { CameraView, useCameraPermissions, useMicrophonePermissions } from 'expo-camera';
import { useKeepAwake } from 'expo-keep-awake';
import { useVideoPlayer, VideoView } from 'expo-video';
import { useEvent } from 'expo';
import * as ImagePicker from 'expo-image-picker';
import { icons } from '../../../constants';
// import { _uploadVideoAsync, compressImage, compressVideo, storage, uploadThumbnail } from '../../firebase';
import { api, BASE_URL } from '../../../apiCalls';
import { generateThumbnail } from '../../../videoFiles';

import {  getUploadImageUrl, getUploadVideoUrl, uploadImageToBlackBlaze, uploadVideoToBackblaze } from '../../../uploadFileToBlackBlaze';
import { compressImage } from '../../../utilities/fileCompressor';
import { useLoading } from '../../../context/loadingContext';
import { LinearGradient } from 'expo-linear-gradient';
import UploadVideoButton from '../../custom/uploadVideoButton';
import RecordVideoButton from '../../custom/recordVideoButton';
import RecordingButton from '../../custom/recordingButton';
import { RecordingTimer } from '../../custom/recordingTimer';
import { enqueueStagePerformanceUpload } from '../../../services/uploads';
import * as FileSystem from "expo-file-system/legacy";

// import { makeFastStart, normalizePath } from '../../ffmpeg/ffmpeg';


export default function JoinStage({stage , user, isPlaying , setIsPlaying, channel,
                                             setJoinStage
                                             , setStage , 
                                             bottom}) {
  const { globalRefresh, setGlobalRefresh , spacing , scale} = useGlobalContext()
  const cameraRef = useRef(null);
  const [facing, setFacing] = useState('back');
  const [permission, requestPermission] = useCameraPermissions()
  const [audioPermission, requestAudioPermission] = useMicrophonePermissions();
  const [videoUri, setVideoUri] = useState(null);
  const [isRecording, setIsRecording] = useState(false);
  const [timer, setTimer] = useState(0);
//   const [isPlaying, setIsPlaying] = useState(false)
  const [visible, setVisible] = useState(false);
  const [thumbNailURL,setThumbNailURL] = useState(null)
  const { showLoading, hideLoading } = useLoading();
  const { width ,height} = Dimensions.get("window");
  const [loading, setLoading] = useState(false)
  const timerRef = useRef(null);


  useKeepAwake();

  const player = useVideoPlayer
  (
    videoUri
    , (player) => {
    player.loop = true;
    player.volume = 0.5
    player.pause() ;
    player.timeUpdateEventInterval = 0.1;
  });

const { playing } = useEvent(player, 'playingChange', { playing: player.playing });

useEffect(() => {
   const makeThumbNail = async () => {
    if(videoUri)
      { 
       setLoading(true)
       const imageUrl = await generateThumbnail(videoUri)
       const compressed = await compressImage(imageUrl.uri)
       setThumbNailURL(compressed)
       setTimeout(() => {
        setLoading(false)
        player.replaceAsync(videoUri).then(()=> {setIsPlaying(true)});
        player.play()
       }, 1000);
      }
   }
   makeThumbNail()
}, [videoUri])

const toggleVideoPlaying = () =>{
    if(isPlaying){
      player.pause()
      setIsPlaying(false)

    }else {
      player.play()
      setIsPlaying(true)
    }
}


  const requestMediaPermissions = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission to access media library is required!');
      return false;
    }
    return true;
  };
  useEffect(() => {
    requestPermission()
    requestAudioPermission()
  }, [])

  function toggleCameraFacing() {
    setFacing(current => (current === 'back' ? 'front' : 'back'));
  }

  const startRecording = async () => {
    try {
      setVideoUri(null);
      let options = {
        maxDuration: 120,
      };
      // IMPORTANT: start recording FIRST
      const videoPromise = cameraRef.current.recordAsync(options);
      // NOW start timer AFTER recording is truly running
      setIsRecording(true);
      setTimer(0);
      timerRef.current = setInterval(() => {
        setTimer((prev) => prev + 1);
      }, 1000);
      const video = await videoPromise;
      setVideoUri(video.uri);
      clearInterval(timerRef.current);
      timerRef.current = null;
      setIsRecording(false);
    } catch (err) {
      console.log(err);
      clearInterval(timerRef.current);
      timerRef.current = null;
      setIsRecording(false);
    }
  };

  const stopRecording = async () => {
    try {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
      console.log(timer)
      await cameraRef.current?.stopRecording();
      setIsRecording(false);
      setReplayRecording(false);
    } catch (err) {
      console.log(err);
    }
  };


   const uploadVideo =async()=>{
    try {
      const permissionGranted = await requestMediaPermissions();
      if (!permissionGranted || loading) return;
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ["videos"],
        allowsEditing: true,
        aspect: [16, 9],
        quality: 1,
      });
      setVideoUri(result.assets[0].uri)
    } catch (error) {
      console.log(error)
    }
  }    

  
  const upload = async()=>{
    if(videoUri ){
      showLoading("uploading the video ...")
      const optimizedVideo = videoUri // await makeFastStart(videoUri);

      setTimeout(() => {
        setJoinStage(false)
        setStage(true)
        hideLoading()
        }, 2500); 

      Promise.all([
        getUploadVideoUrl(user._id , user.email , "talent" ),
        getUploadImageUrl(user._id , user.email , "thumbnail")
      ]).then(([videoRes, thumbRes] ) =>
         {
       
            Promise.all([
              uploadVideoToBackblaze(videoRes, videoUri ),
              uploadImageToBlackBlaze(thumbRes, thumbNailURL),
            ])
              .then(async([videoUpload, thumbnailUpload]) => {
              
                let body = {
                  publicUrl : user.profileImage.publicUrl,
                  user_id : user._id,
                  name : user.name,
                  // video_url : urls[0],
                  email : user.email,
                  city: user.city,
                  country : user.country,
                  // thumbNail:urls[1],
                  room_id:stage._id,  
                  type:participation,
                  videoFileName : videoUpload.fileName,
                  videoFileId: videoUpload.fileId,
                  thumbnailFileName : thumbnailUpload.fileName,
                  thumbnailFileId : thumbnailUpload.fileId,
                  // thumbnailSignedUrl : `https://f000.backblazeb2.com/file/challengify-images/${thumbRes.fileName}`,
                  videoToDelete : participation == "update" ? stage.contestants.find(c => c.user_id == user._id).video :
                                  participation == "qupdate" ? stage.queue.find(c => c.user_id == user._id).video :
                                  participation == "eupdate" ?  stage.eliminations.find(c => c.user_id == user._id).video : null ,
                  thumbnailToDelete : participation == "update" ? stage.contestants.find(c => c.user_id == user._id).thumbnail :
                                  participation == "qupdate" ? stage.queue.find(c => c.user_id == user._id).thumbnail :
                                  participation == "eupdate" ?  stage.eliminations.find(c => c.user_id == user._id).thumbnail: null    
                }

                if(participation == "new" || participation == "queue"){
                  try {
                    const res = await api.post(`/talents/uploads/${stage._id}`, body);
                    if (res.data === "challenge expired") {
                      return setIsExpired(true);
                    }
                    setstage(res.data);
                    setTimeout(() => {
                      if (participation === "new") {
                        setGlobalRefresh(true);
                        setStage(true);
                        setSelectedContestant({
                          ...res.data.contestants.find(c => c.user_id == user._id),
                          rank: res.data.contestants.length
                        });
                      }
                      if (participation === "queue") {
                        setGlobalRefresh(true);
                        setStage(false);
                        setSelectedContestant(null);
                      }
                    }, 500);
                  } catch (err) {
                    console.error("Failed to save video metadata:", err.response?.data || err.message);
                }}

                if(participation == "update" || participation == "qupdate" || participation == "eupdate" ){
                  await  api.patch(`/talents/update/${stage._id}`,body)
                   .then(   
                     res =>  {
                         if(res.data === "challenge expired") return setIsExpired(true)      
                           setstage(res.data)
                           setTimeout(() => {
                                 if(participation == "update"){
                                     setGlobalRefresh(true)
                                     setStage(true)
                                     const rank = res.data.contestants.findIndex( c => c.user_id == user._id)
                                     setSelectedContestant({...res.data.contestants.find( c => c.user_id == user._id),rank:rank +1 })
                                 }
                                 if(participation == "qupdate" || participation == "eupdate"){
                                     setGlobalRefresh(true)
                                     setStage(false)
                                     setSelectedContestant(null)
                                 }
                           } , 500); 
                           
           
                       
                     } )
                  }

            })
      })
     }
  }

  const deleteOriginalFiles = async () => {
    try {
      if (videoUri) {
        await FileSystem.deleteAsync(videoUri, {
          idempotent: true,
        });
        console.log("🧹 Original video removed");
      }
  
      if (thumbNailURL) {
        await FileSystem.deleteAsync(thumbNailURL, {
          idempotent: true,
        });
        console.log("🧹 Original thumbnail removed");
      }
    } catch (error) {
      console.error(
        "❌ Failed to remove original performance files:",
        error
      );
    }
  };

  const submitPerformance = async () => {
    try {

      showLoading("uploading performance")
      await enqueueStagePerformanceUpload({
        // Selected media
        videoUri: videoUri,
        thumbnailUri: thumbNailURL,
        // Stage destination
        stageId: stage._id,
        channel : channel, // "stage" or "queue"
        // Owner information used by the upload service
        ownerId: user._id,
        ownerEmail: user.email,
        // Contestant information sent to the backend
        user_id: user._id,
        name: user.name,
        email: user.email,
        city: user.city,
        country: user.country,
      });
  
      // The queue has copied the selected files into persistent storage.
      // We can now delete the original files.
      await deleteOriginalFiles();
      hideLoading();
      setJoinStage(false);
    //   router.back();
  
    } catch (error) {
      console.error("Stage performance submission error:", error);
      hideLoading();
      Alert.alert(
        "Upload error",
        error?.message || "Failed to submit your performance."
      );
    }
  };

  return ( 
  <View
  className = "flex-1 mt-14">
  {videoUri && !loading  ? (
        <>
             <VideoView 
                     style={{ minWidth:'100%' ,minHeight:'100%',opacity: isPlaying ? 1 : 1}}
                     player={player}
                     contentFit='cover'
                     nativeControls ={false}
                     pointerEvents='box-only'
                         />
             <TouchableOpacity 
                             hitSlop={Platform.OS === "android" &&{ top: 400, bottom: 400, left: 400, right: 400 }}
                             onPress={ 
                                 toggleVideoPlaying
                                 // () => { (!isPlaying ? ( player.play(), setIsPlaying(true) ) : ( player.pause() , setIsPlaying(false) ) )} 
                             }
                             className={
                                     "w-full h-full flex-col absolute top-  justify-center items-center"
                             }
                             >
                             <Image 
                             className="w-14 h-14 opacity-100"
                             source={!isPlaying && icons.play}/>
             </TouchableOpacity>
             {!isPlaying && (
           <View
           style={{
             bottom: bottom + 10,
           }}
           className="absolute px-5 flex-row w-full justify-between items-center opacity-95"
         >
         
           {/* ❌ CANCEL */}
           <View className="w-[32%] items-center">
         
             <TouchableOpacity
               onPress={() => setIsRecording(false)}
               onPressOut={() => {
                 setVideoUri(null);
               }}
               activeOpacity={0.85}
               className="
                 w-full
                 flex-row
                 items-center
                 justify-center
                 gap-2
         
                 py-3
         
                 rounded-2xl
                 bor der
                 bord er-[#ff6b81]
                 bg-[#7a0814]
               "
               style={{
                 shadowColor: '#ff4d6d',
                 shadowOpacity: 0.25,
                 shadowRadius: 12,
                 shadowOffset: {
                   width: 0,
                   height: 4,
                 },
                 elevation: 10,
               }}
             >
         
               <Image
                 className="w-5 h-5"
                 source={icons.back}
                 resizeMode="contain"
               />
         
               <Text
                 style={{
                   fontSize: width /40,
                   letterSpacing: 1,
                 }}
                 className="text-white font-black"
               >
                 CANCEL
               </Text>
         
             </TouchableOpacity>
         
           </View>
         
           {/* ✅ SUBMIT */}
           <View className="w-[32%] items-center">
         
             <TouchableOpacity
               onPress={submitPerformance}
               activeOpacity={0.85}
               className="
                 w-full
                 flex-row
                 items-center
                 justify-center
                 gap-2
                 py-3
                 rounded-2xl
                 bo rder
                 bor der-[#ffe58f]
                 bg-[#916906]
               "
               style={{
                 shadowColor: '#ffd700',
                 shadowOpacity: 0.3,
                 shadowRadius: 14,
                 shadowOffset: {
                   width: 0,
                   height: 4,
                 },
                 elevation: 12,
               }}
             >
         
               <Image
                 className="w-5 h-5"
                 source={icons.submit}
                 resizeMode="contain"
               />
         
               <Text
                 style={{
                   fontSize: width /40,
                   letterSpacing: 1,
                 }}
                 className="text-white font-black"
               >
                 SUBMIT
               </Text>
         
             </TouchableOpacity>
         
           </View>
         
         </View>
              )}
        </>
         ):
         (     
       <>
         <CameraView ref={cameraRef} videoQuality="720p"
                mode='video'
                facing={facing}
                style={{minWidth:'100%',minHeight:'100%',opacity:0.9}}   
                className = "items-center justify-center"
                  />   
                   {/* <LinearGradient
                      colors={[
                        "rgba(0,0,0,0.75)",
                        "transparent",
                        "rgba(0,0,0,0.95)",
                      ]}
                      style={{
                        position: "absolute",
                        width: "100%",
                        height: "100%",
                      }}
                    /> */}
               {!isRecording && (
                 <View 
                 style={{backgroundColor: !isRecording ?"#523c2":"transparent" ,
                  bottom:bottom
                 }}
                 className="absolute  w-[100%] flex-row justify-evenly items-center  opaci ty-85" > 
                       <RecordVideoButton onPress={isRecording? stopRecording : startRecording}  />
                       <UploadVideoButton onPress={uploadVideo} loading = {loading} />
                      
               </View>
              )}
             {!isRecording && (  
                  <View
                  className="flex-col absolute w-full top-[35%] justify-center items-center  " >
                               <TouchableOpacity 
                                //    style={styles.buttonContainer} 
                                   className=" p-3 px-6 rounded-xl justify-center border border-gray-400  gap-1 items-center"
                                   onPress={()=> {setJoinStage(false)}}>
                                     {/* <View style={styles.iconWrapper}>
                                     <AntDesign name="close" size={width/20} color="white" /> 
                                     </View> */}
                                    <Text
                                            style={{
                                            fontSize: scale(11),
                                            letterSpacing: 1,
                                            fontWeight : "600"
                                            }}
                                            className="text-white font-black"
                                        >
                                            CANCEL
                                    </Text>
                               </TouchableOpacity>
                 </View>
                             )}
              {!isRecording && (  
                <View
                className="flex-col absolute w-full top-[50%] justify-center gap-1 items-center  " >
                    <TouchableOpacity
                                className=" px-6 justify-center gap-1 items-center  "
                                onPress={toggleCameraFacing}
                                        >
                                    <Image
                                    className="w-12 h-12"
                                    source ={icons.flip}
                                    resizeMode='contain'
                                    />
                                    
                    </TouchableOpacity> 
                </View>
              )}

             {isRecording && ( 
             <View 
                     style={{backgroundColor: !isRecording ?"#523c2":"transparent"}}
                     className="absolute bottom-10 w-[100%] flex-col justify-start items-center  bg- opacity-100 ">
                       
                           <RecordingButton  onPress = {stopRecording } loading={loading} />
                           <RecordingTimer timer={timer} />
                         
              </View>
              
             )}
       </>
     )}
</View>
)
}

const styles = StyleSheet.create({
buttonContainer: {
flexDirection: 'row', 
alignItems: 'center', 
backgroundColor: 'red', // Example background color
padding: 5,
borderRadius: 50, // For a rounded button
elevation: 3, // For Android shadow effect
shadowColor: '#000', // For iOS shadow
shadowOffset: { width: 0, height: 2 },
shadowOpacity: 0.3,
shadowRadius: 3,
},
iconWrapper: {
//   marginRight: 10,
},
buttonText: {
color: 'white',
fontSize: 16,
fontWeight: 'bold',
},
});

