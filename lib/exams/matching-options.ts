/** Older attempts omit matching metadata in the student response. Recognize
 * only the explicit German instruction, without relying on the answer key. */
export function isOptionTaken(input:{
 instruction:string;unique?:boolean;none?:number;optionCount:number;index:number
 question:string;questions:readonly string[];answers:Record<string,number|string>
}):boolean{
 const {instruction,unique,none,optionCount,index,question,questions,answers}=input
 const matching=unique===true||/jed(?:e|es|er) (?:anzeige|überschrift|wort).*?(?:nur einmal|höchstens einmal)/i.test(instruction)
 if(!matching)return false
 const reusable=none??(/wählen sie x/i.test(instruction)?optionCount-1:-1)
 if(index===reusable)return false
 return questions.some(id=>id!==question&&answers[id]===index)
}
