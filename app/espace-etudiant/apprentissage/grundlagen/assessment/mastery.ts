export function mastery(days:number,perfectDays:number){
 const level=days>=10?3:days>=3?2:days>=1?1:0;
 return {level,badges:[days>=1,days>=3,days>=10,perfectDays>=3]};
}
