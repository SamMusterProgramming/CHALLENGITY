import axios from "axios";
import { api, BASE_URL } from "./config";
import { stageOrderMap } from "../utilities/TypeData";



// joing stage , queue , elimination 

export const joinStageOrQueue = async (stage_id, body) => {
  try {
    const res = await api.post(
      `/talents/joinStage/${stage_id}`,
      body
    );

    return res.data;
  } catch (error) {
    console.log(error);
    throw error;
  }
};


export const deleteContestantStage = async(stage_id,body, setTalentRoom ) =>{
  try {
    await api.patch(`/talents/delete/contestant/stage/${stage_id}`,body)
    .then(res =>  {
         setTalentRoom(res.data)
      } )
  } catch (error) {
    console.log(error)
  }
 }

 export const deleteContestantQueue = async(stage_id,body, setStage ) =>{
  try {
    await api.patch( BASE_URL + `/talents/delete/contestant/queue/${stage_id}`,body)
    .then(res =>  {
         setStage(res.data)
      } )
  } catch (error) {
    console.log(error)
  }
 }

 export const deleteContestantElimination = async(stage_id,body, setStage) =>{
  try {
    await api.patch( BASE_URL + `/talents/delete/contestant/Elimination/${stage_id}`,body)
    .then(res =>  {
         setStage(res.data)
      } )
  } catch (error) {
    console.log(error)
  }
 }

 export const deletePerformanceStage = async(stage_id,body, setStage , setContestant) =>{
  try {

    await api.patch( BASE_URL + `/talents/delete/performance/stage/${stage_id}`,body)
    .then(res =>  {
         setStage(res.data)
         const myContestant = res.data.contestants.find ( c => c.user_id === body.user_id)
         setContestant(myContestant)
      } )
  } catch (error) {
    console.log(error)
  }
 }

 export const deletePerformanceQueue = async(stage_id,body, setStage) =>{
  try {
  
    await api.patch( BASE_URL + `/talents/delete/performance/queue/${stage_id}`,body)
    .then(res =>  {
         setStage(res.data)
      } )
  } catch (error) {
    console.log(error)
  }
 }

 export const backInQueue = async(stage_id, body, setStage) =>{
  try {
  
    await api.patch( BASE_URL + `/talents/back/queue/${stage_id}`,body)
    .then(res =>  {
         setStage(res.data)
      } )
   
  } catch (error) {
    console.log(error)
  }
 }




export const toggleFavouriteStage = async(user_id ,body, setData)=>{
 
  try {
      await api.post( BASE_URL + `/talents/favourite/${user_id}`,body)
      .then(res => {
 
          setData(res.data) 
      }
       )
  } catch (error) {
      console.log(error)
  }
} 


// ***********************************like Talent posts *************************

export const getHotStages = async(user_id , setData ) =>{
      try { 
        // setIsFetching(true)
      await 
      api.get(`/talents/hotStages/${user_id}`)
      .then(res =>  {
        const data = []
        if(res.data.length > 0) {
            res.data.forEach(element => {
               data.push({...element  })
            });
        } 
        // data.sort((a, b) => 
        //   new Date(b.updatedAt) - new Date(a.updatedAt) )
        setData(data)

        } ).finally(() =>{
          // setIsFetching(false)
        })
    } catch (error) {
      console.log(error)
    }
    }

export const getTrendingStages = async(userCountryCode , setData ) =>{
      try { 
        // setIsFetching(true)
      await 
      api.get(`/talents/trendingStages/${userCountryCode}`)
      .then(res =>  {
        const data = []
        if(res.data.length > 0) {
            res.data.forEach(element => {
               data.push({...element  })
            });
        } 
        // data.sort((a, b) => 
        //   new Date(b.updatedAt) - new Date(a.updatedAt) )
        setData(data)

        } ).finally(() =>{
          // setIsFetching(false)
        })
    } catch (error) {
      console.log(error)
    }
    }

export const getFavouriteStages = async( user_id ,  setFavourites) =>{
      try { 
      await api.get( BASE_URL + `/talents/favouriteStages/${user_id}`)
      .then(res =>  {
           setFavourites(res.data)
        } )
        .finally(()=>{
          // setIsLoading(false)
        })
    } catch (error) {
      console.log(error)
    }
    }

export const getStageById = async( stage_id ) =>{
      try { 
      const res = await api.get( BASE_URL + `/talents/stage/${stage_id}`)
      
           return res.data ;
     
    } catch (error) {
      console.log(error)
    }
    }

export const getFavouriteChallenges = async( user_id , data  , setFavourites) =>{
      try { 
      await axios.post( BASE_URL + `/challenges/favourites/${user_id}` , data)
      .then(res =>  {
           setFavourites(res.data)
        } )
        .finally(()=>{
          // setIsLoading(false)
        })
    } catch (error) {
      console.log(error)
    }
    }

export const getAllTalentStages = async( setTalentStages) =>{
      try {
        await api.get( `/talents/stages` )
        .then(res =>  {
          // console.log(res.data)
          setTalentStages(res.data)  
          })
          .finally(()=>{
            // setIsLoading(false)
          })
      } catch (error) {
        console.log(error)
      }
     }

export const getRegionTalentStages = async(region , setTalentStages) =>{
      try {
        await api.get(`/talents/stages/region/${region}` )
        .then(res =>  {
          const stages = res.data ; 
          const sortedStages = stages.sort((a, b) => {
            return (
              (stageOrderMap[a.name] || Number.MAX_SAFE_INTEGER) -
              (stageOrderMap[b.name] || Number.MAX_SAFE_INTEGER)
            );
          });
          setTalentStages([...sortedStages])  
          })
          .finally(()=>{
            // setIsLoading(false)
          })
      } catch (error) {
        console.log(error)
      }
     }

export const getStageByNameAndRegion = async(body ) =>{
      try {
        return await api.post(`/talents/findStage` ,body )
        .then(res =>  {
             return res.data 
          })
          .finally(()=>{
            // setIsLoading(false)
          })
      } catch (error) {
        console.log(error)
      }
     }


     //****************geo location , ip , user location */

export const canAttendStage = async (room_id , gpsLocation ) => {
      try {
           const response = await api.post(
          `/talents/geoAccess/${room_id}`,
          {
            gpsCountryCode: gpsLocation?.countryCode,
          }
        );
        return response.data;
      } catch (error) {
        console.error("Join stage error:", error.response?.data);
        throw error;
      }
    };

    //****************** votes, likes , flags  , posts of stages *************/

    export const getLikerEntry = async(stage_id , liker_id ) =>{
      try {
       const res =   await api.get(`/talents/like/entry/`, {
          params: {
            stage_id,
            liker_id,
          },
        } )
        return res.data
      } catch (error) {
        console.log(error)
      }
     }

     export const likeForContestant  = async(stage_id ,liker_id, post_id ) =>{
      try {
       const res =   await api.post(`/talents/likes/`,{}, {
          params: {
            stage_id,
            liker_id,
            post_id,
          },
        } )
        return res.data
      } catch (error) {
        console.log(error)
      }
     }



    export const getVoterEntry = async(stage_id , voter_id ) =>{
      try {
       const res =   await api.get(`/talents/votes/entry/`, {
          params: {
            stage_id,
            voter_id,
          },
        } )
        return res.data
      } catch (error) {
        console.log(error)
      }
     }

     export const voteForContestant  = async(stage_id , post_id , setStage) =>{
      try {
       const res =   await api.post(`/talents/votes/`,{}, {
          params: {
            stage_id,
            post_id,
          },
        } )
        // return
        setStage(res.data)
      } catch (error) {
        console.log(error)
      }
     }

     export const feedContestantPost  = async(stage_id , post_id , page) =>{
      try {
        const response = await api.post(
          "/talents/feeds/",
          {
            page: page,
            limit: 15,
          },
          {
            params: {
              stage_id,
              post_id,
            },
          }
        );
        return response.data
      } catch (error) {
        console.log(error)
      }
     }

     export const createFeedContestantPost  = async(stage_id , post_id ,feeder_id , feedContent) =>{
      try {
        const response = await api.post(
          "/talents/feed/create/",
          {
            feeder_id,
            feedContent,
          },
          {
            params: {
              stage_id,
              post_id,
            },
          }
        );
        return response.data
      } catch (error) {
        console.log(error)
      }
     }

     export const deleteContestantFeed = async (
      stage_id,
      post_id,
      feed_id,
      feeder_id
    ) => {
      try {
        const response = await api.post(
          "/talents/feed/delete/",
          {
          feeder_id
          },
          {
            params: {
              stage_id,
              post_id,
              feed_id,
            }
          }
        );
    
        return response.data;
      } catch (error) {
        console.log(
          "deleteContestantFeed error:"
          // error.response?.data || error.message
        );
    
        throw error;
      }
    };

