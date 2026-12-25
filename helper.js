import { icons } from "./constants";
import { countries, COUNTRY_CONTINENTS } from "./utilities/TypeData";


export const findTopChallengers = (participants) => {
    let obj = {
        topChallenger : participants[0].name,
        votes : participants[0].votes
      }       
     participants.forEach(participant => {
        if(participant.votes > obj.votes) obj = {
            ...obj,
            topChallenger:participant.name,
            votes:participant.votes
          }
      });
      return obj
}

export const sortChallengeByVotes = (participants) =>{
     participants.sort((a,b)=>{
      const jA = a.votes;
      const jB = b.votes;
      return jB - jA;
     })
     return participants
}

export const getInition= (name) =>{
      const splitName = name.split(" ")
      let inition = ""
      splitName.forEach(word => {
          inition = inition + word.charAt(0).toUpperCase()
      })
  
  return inition
}

export function concatenateAndSortByDate(arr1, arr2, dateKey) {
    const combinedArray = arr1.concat(arr2);
  
    combinedArray.sort((a, b) => {
      return new Date(a[dateKey]) - new Date(b[dateKey]);
    });
  
    return combinedArray;
  }


  export function getTimeLapse(createdAt){
    const now = new Date();
    const createdDate = new Date(createdAt);
    const timeDiff = now.getTime() - createdDate.getTime();
    const seconds = Math.floor(timeDiff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    const months = Math.floor(days / 30);
    const years = Math.floor(months / 12);
    if (seconds < 60) {
      return `${seconds} Sec `;
    } else if (minutes < 60) {
      return  `${minutes} Min`;
    } else if (hours < 24) {
      return `${hours} Hr`;
    } else if (days < 30) {
      return `${days} D `;
    } else if (months < 12) {
      return `${months} Mo`;
    } else {
      return `${years} Y`;
    }
  }

  export function formatTime(milliseconds) {
    let seconds = Math.floor((milliseconds / 1000) % 60);
    let minutes = Math.floor((milliseconds / (1000 * 60)) % 60);
    let hours = Math.floor((milliseconds / (1000 * 60 * 60)));
    const formattedHours = hours.toString().padStart(2, '0');
    const formattedMinutes = minutes.toString().padStart(2, '0');
    const formattedSeconds = seconds.toString().padStart(2, '0');
    return `${formattedMinutes}:${formattedSeconds}`;
  }


  export function getRandomInt(min, max) {
    const minCeiled = Math.ceil(min);
    const maxFloored = Math.floor(max);
    return Math.floor(Math.random() * (maxFloored - minCeiled) + minCeiled); 
  }

  export function generateRandomString(length) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }

  export function screenSize(widh ,height, setScreen) {
      widh < 330 ? setScreen(true) : setScreen(true)
  }


 export function getIcon(name){
    switch (name) {
       case "Music":
           return icons.music
           break;
       case "Magic":
           return icons.magic
           break;
       case "Asia":
           return icons.asia
           break;
       case "Africa":
           return icons.africa
           break;
        case "Europe":
             return icons.europe
             break;
        case "America":
            return icons.america
            break;
       case "Fitness":
            return icons.fitness
            break;
       case "Art":
            return icons.art
            break;
      case "Food":
            return icons.eating
            break;
      case "Dancing":
            return icons.dance
              break;
      case "Tech":
            return icons.tech
            break;
      case "Gaming":
            return icons.game
            break;
      case "Adventure":
            return icons.adventure
            break;
      case "Instrument":
              return icons.instrument
              break;
      case "Gaming":
              return icons.gamet
              break;
      case "Sport":
              return icons.sport
              break;
      case "Science":
              return icons.science
              break;
      case "Comedy":
              return icons.comedy
              break;
      case "Diet":
              return icons.diet
              break;

      case "home":
              return icons.home
              break;
      case "talent":
              return icons.talent
              break;
      case "challenge":
              return icons.challenge
              break;
      case "notification":
              return icons.notification
              break;
      case "profile":
              return icons.profile
              break;

      case "Public":
                return icons.publi
                break;
      case "Private":
                return icons.priv
       default:
           break;
    }
 }

 export function getStageLogo(name){
  switch (name) {
     case "Music":
         return icons.singingstage
         break;
     case "Magic":
         return icons.magicstage
         break;
     case "Asia":
         return icons.asia
         break;
     case "Africa":
         return icons.africa
         break;
      case "Europe":
           return icons.europe
           break;
      case "America":
          return icons.america
          break;
     case "Fitness":
          return icons.fitnessstage
          break;
     case "Art":
          return icons.artstage
          break;
    case "Food":
          return icons.eatingstage
          break;
    case "Dancing":
          return icons.dancingstage
            break;
    case "Tech":
          return icons.singingstage
          break;
    case "Gaming":
          return icons.singingstage
          break;
    case "Adventure":
          return icons.singingstage
          break;
    case "Instrument":
            return icons.singingstage
            break;
    case "Gaming":
            return icons.singingstage
            break;
    case "Sport":
            return icons.singingstage//sportstage
            break;
    case "Science":
            return icons.singingstage
            break;
    case "Comedy":
            return icons.comedystage
            break;
    case "Diet":
            return icons.singingstage
            break;

    case "home":
            return icons.home
            break;
    case "talent":
            return icons.talent
            break;
    case "challenge":
            return icons.challenge
            break;
    case "notification":
            return icons.notification
            break;
    case "profile":
            return icons.profile
            break;

    case "Public":
              return icons.publi
              break;
    case "Private":
              return icons.priv
     default:
         break;
  }
}

 export const countryCodes = {
  'US': 'United States',
  'CA': 'Canada',
  'GB': 'United Kingdom',
  'DE': 'Germany',
  'FR': 'France',
  'JP': 'Japan',
  'AU': 'Australia',
  'IN': 'India',
  'CN': 'China',
  "DZ": 'Algeria'
};


export function selectIcon(name){
  switch (name) {
        case "home":
           return "home"
           break;
        case "talent":
           return "star"
           break;
        case "challenge":
           return "sword-cross"
           break;
        case "notification":
            return "bell-ring"
            break;
        case "profile":
            return "account"
            break;
        case "favourite":
            return "heart"
            break;
        case "stats":
            return "poll"
            break;
        case "trophy":
            return "trophy"
            break;
  }
}
export function selectIconColor(name){
  switch (name) {
      case "home":
           return "#3B82F6"
           break;
      case "talent":
           return "#edc153"
           break;
      case "challenge":
           return "#F97316"
           break;
      case "notification":
          return "#07a8e3"
          break;
       case "profile":
            return "#6366F1"
            break;
       case "favourite":
            return "#EC4899"
            break;
      case "stats":
            return "#10B981"
            break;
      case "trophy":
            return "#F59E0B"
            break;
  }
}


export const getCountriesByRegion = (regionId) => {
  const codes = COUNTRY_CONTINENTS[regionId];
  return countries.filter(country =>
    codes.includes(country.code)
  );
};

export const getRegionName = (countryCode) => {
        for (const [region, countries] of Object.entries(COUNTRY_CONTINENTS)) {
          if (countries.includes(countryCode)) {
            return region;
          }
        }
        return null;
};


export const extractStageEntries = (
        userTalents = [],
        userId
      ) => {
        if (!Array.isArray(userTalents) || !userId) {
          return [];
        }
      
        const normalizedUserId = userId.toString();
        const stageEntries = [];
      
        userTalents.forEach((stage) => {
          if (!stage?._id) {
            return;
          }
      
          const stageId = stage._id.toString();
  
      
          const contestantEntry =
            stage.contestants?.find(
              (entry) =>
                entry?.user_id?.toString() ===
                normalizedUserId
            );
      
          const queueEntry =
            stage.queue?.find(
              (entry) =>
                entry?.user_id?.toString() ===
                normalizedUserId
            );
      
          const eliminationEntry =
            stage.eliminations?.find(
              (entry) =>
                entry?.user_id?.toString() ===
                normalizedUserId
            );
      
      
          let entry = null;
          let status = null;
          let statusKey = null;
      
          if (eliminationEntry) {
            entry = eliminationEntry;
            status = "Eliminated";
            statusKey = "eliminated";
          } else if (queueEntry) {
            entry = queueEntry;
      
            status = "In Queue";
            statusKey = "queue";
          } else if (contestantEntry) {
            entry = contestantEntry;
      
            status = "On Stage";
            statusKey = "contestant";
          }
      
   
      
          if (!entry) {
            return;
          }
      
      
      
          const performances = Array.isArray(
            entry.performances
          )
            ? [...entry.performances]
            : [];
      
          
      
          performances.sort((a, b) => {
            const dateA = new Date(
              a?.date ||
                a?.createdAt ||
                0
            ).getTime();
      
            const dateB = new Date(
              b?.date ||
                b?.createdAt ||
                0
            ).getTime();
      
            return dateB - dateA;
          });
      
          
      
          const latestPerformance =
            performances.length > 0
              ? performances[0]
              : null;
      
      
      
          const rank =
            entry.rank !== undefined &&
            entry.rank !== null
              ? entry.rank
              : null;
      
          const votes =
            typeof entry.votes === "number"
              ? entry.votes
              : 0;
      
          const likes =
            typeof entry.likes === "number"
              ? entry.likes
              : 0;
      
          
      
          stageEntries.push({
            _id: entry._id,
            entryId: entry._id,
            userId: entry.user_id,
            // src: "stage" ,
            stageId: stage._id,
            stageName: stage.name,
            region: stage.region,
            description: stage.desc || "",
            status,
            statusKey,
            performances,
            performanceCount: performances.length,
            latestPerformance,
            rank,
            votes,
            likes,
            maxContestants:
              stage.MAXCONTESTANTS ?? null,
            audience:
              stage.audience || null,
            createdAt:
              entry.createdAt || null,
            stageCreatedAt:
              stage.createdAt || null,
            updatedAt:
              stage.updatedAt || null,
            stage: {
              _id: stage._id,
              name: stage.name,
              contestantCount : stage.contestants.length,
              desc: stage.desc || "",
              region: stage.region,
              MAXCONTESTANTS:
                stage.MAXCONTESTANTS ?? null,
              audience:
                stage.audience || null,
              createdAt:
                stage.createdAt || null,
              updatedAt:
                stage.updatedAt || null,
            },
    
            entry,
          });
        });
      
        return stageEntries;
      };


  export  const formatCount = (value = 0) => {
    const number = Number(value) || 0;
    if (number >= 1000000) return `${(number / 1000000).toFixed(1)}M`;
    if (number >= 1000) return `${(number / 1000).toFixed(1)}K`;
    return `${number}`;
  };


  export const talentAvatar = {
    singing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/singingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f115d68120db925e6_d20261023_m032508_c005_v0501050_t0013_u01792725908900",
      fileName: "singingAvatar.jpg",
    },

    rapping: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/rappingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f10108a28e2efadc7_d20261112_m181937_c005_v0501022_t0048_u01794507577144",
      fileName: "rappingAvatar.jpg",
    },

    beatboxing: {
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/beatboxingAvatar.jpg",
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/beatboxingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    guitar: {
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/beatboxingAvatar.jpg",
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/guitarAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    piano: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/pianoAvatar.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    violin: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/violinAvatar.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

     flute: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/fluteAvatar.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    drumming: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/drummingAvatar.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    djing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/music/djingAvatar.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },
    
    // dancing , physical activities
    
    dancing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/dancingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103c79a1285a8513_d20261023_m040640_c005_v0501012_t0036_u01792728400007",
      fileName: "dancingAvatar.avif",
    },

    fitness: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/fitnessAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f10112dfad7f433b3_d20261023_m040019_c005_v0501045_t0015_u01792728019183",
      fileName: "fitnessAvatar.webp",
    },
  

    acrobatics: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/acrobaticsAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    karate: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/karateAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    parkour: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/parkourAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    skating: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/skatingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    yoga: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/physical/yogaAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },


  // magic and entertainment

    magic: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/magicAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f10786fa5a6a80b54_d20261023_m034803_c005_v0501036_t0019_u01792727283574",
      fileName: "magicAvatar.jpg",
    },

    comedy: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/comedyAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },
  
    mentalism: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/mentalismAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    ventriloquism: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/ventriloquismAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    juggling: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/jugglingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    puppetry: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/puppetryAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    stunts: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/stuntsAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    talespin: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/entertainment/talespinAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

   // art and visual talent

    art: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/artAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f11805213be353ac2_d20261103_m192403_c005_v0521006_t0005_u01793733843268",
      fileName: "artAvatar.jpg",
    },
    photography: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/photographyAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    filmmaking: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/filmmakingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    animation: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/animationAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    design: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/designAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    fashion: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    //tech unfinished 

    tech: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/tech/techAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    // other talent

    eating: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/others/eatingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    cooking: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/others/cookingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    speedcubing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/others/speedcubingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    whistling: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/others/whistlingAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

  };

  export const arenaProfileAvatar = {
    singing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/singing.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11756d5c1a3578d8_d20261110_m072121_c005_v0501005_t0005_u01794295281650",
      fileName: "singingAvatar.jpg",
    },

    rapping: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/rapping.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1025294304a0af92_d20261112_m181351_c005_v0501015_t0007_u01794507231401",
      fileName: "rapping.jpg",
    },

    beatboxing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/beatboxing.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1191e0d56fe04d25_d20261112_m182614_c005_v0501048_t0056_u01794507974550",
      fileName: "rapping.jpg",
    },

    guitar: {
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/beatboxingAvatar.jpg",
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/guitar.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    piano: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f10323767282dc6b7_d20261112_m194444_c005_v0501018_t0050_u01794512684470",
      fileName: "piano.jpg",
    },

    violin: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/violin.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f10323767282dc6b7_d20261112_m194444_c005_v0501018_t0050_u01794512684470",
      fileName: "violin.webp",
    },

    flute: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/flute.jpg",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    drumming: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/drum.jpg",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    djing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/djing.webp",
      // publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/piano.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f11255dccc619454f_d20261112_m182605_c005_v0501052_t0047_u01794507965305",
      fileName: "beatboxingAvatar.jpg",
    },

    // dancing , physical activities

    fitness: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fitness.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f113935f5974fa788_d20261110_m075552_c005_v0501051_t0048_u01794297352929",
      fileName: "fitnessAvatar.webp",
    },
  
    dancing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/dancing.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f111c973071fbed7d_d20261110_m074640_c005_v0501022_t0025_u01794296800053",
      fileName: "dancingAvatar.avif",
    },
  

    acrobatics: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/acrobatics.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    karate: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/karate.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    parkour: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/parkour.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    skating: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/skating.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    yoga: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/yoga.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },

    //magic and entertainment

    magic: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/magic.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f103078e75375de97_d20261110_m074140_c005_v0501052_t0028_u01794296500271",
      fileName: "magicAvatar.jpg",
    },
  
    comedy: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/comedy.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f1088798eff6a28d4_d20261110_m075149_c005_v0501053_t0049_u01794297109087",
      fileName: "comedyAvatar.jpg",
    },

    mentalism: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/mentalism.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },
     
    ventriloquism: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/ventriloquism.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    juggling: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/juggling.webp",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    puppetry: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/puppetry.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },

    stunts: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/stunts.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },
    
    talespin: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/talespin.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f1049249bead5a3ab_d20261023_m035320_c005_v0501038_t0018_u01792727600869",
      fileName: "comedyAvatar.jpg",
    },
    

      // CREATIVE & VISUAL ARTS

    art: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/art.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f100222395ff647e6_d20261110_m071817_c005_v0501009_t0004_u01794295097605",
      fileName: "artAvatar.jpg",
    },
    photography: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/photography.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    filmmaking: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/filmmaker.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    animation: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/animation.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    design: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/design.jpeg",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },
    fashion: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashion.jpg",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    //tech unfinished 

    tech: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    // other talent

    eating: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    cooking: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    speedcubing: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

    whistling: {
      publicUrl: "https://cdn.challenmemey.com/file/challengify-Images/avatar/fashionAvatar.webp",
      fileId: "4_z416b61472e3f671f90c50018_f106e644e992d2d7a_d20261103_m191712_c005_v0501033_t0038_u01793733432117",
      fileName: "instrumentAvatar.jpg",
    },

  };