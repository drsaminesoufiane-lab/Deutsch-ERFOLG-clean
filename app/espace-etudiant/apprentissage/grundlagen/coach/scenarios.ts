export const levels = ['A1','A2','B1','B2'] as const
export type CoachLevel = typeof levels[number]
export const modes = ['repeat','dialogue','planning','discussion','presentation'] as const
export type CoachMode = typeof modes[number]
export function isCoachLevel(value:unknown):value is CoachLevel {return typeof value==='string' && (levels as readonly string[]).includes(value)}
export function isCoachMode(value:unknown):value is CoachMode {return typeof value==='string' && (modes as readonly string[]).includes(value)}
export function allowedModes(level:CoachLevel):readonly CoachMode[]{return level==='A1'||level==='A2'?['repeat','dialogue']:modes}
export const feedbackRequest = 'Bitte gib mir jetzt eine kurze strukturierte Lernrückmeldung.'
const guidance:Record<CoachLevel,string>={
 A1:'Use short main clauses, common everyday words, very slow speech, and examples with present tense.',
 A2:'Use familiar everyday situations, short connected sentences, modal verbs and Perfekt. Speak clearly and slowly.',
 B1:'Use familiar topics and connected speech. Encourage reasons with weil/denn, past experience, subordinate clauses, comparisons and practical solutions. Speak clearly at a moderate pace.',
 B2:'Discuss concrete and abstract questions, pros and cons, counterarguments, nuanced opinions, connectors, and appropriate register. Use natural but clear German. Encourage independent explanations.'
}
const tasks:Record<CoachMode,string>={
 repeat:'Say a useful expression, ask the learner to repeat it, and give cautious audible pronunciation feedback. For B1/B2 use full sentences and useful connectors.',
 dialogue:'Set a realistic role-play related to the chapter. Take one role, ask one question at a time, wait and react naturally.',
 planning:'Plan an event or solve a practical problem together. Ask about time, place, resources and responsibilities. Offer one alternative and negotiate a compromise.',
 discussion:'Ask for an opinion about a question related to the chapter. Invite reasons, a counterargument and a conclusion. Avoid lecturing.',
 presentation:'Invite a short talk on the chapter with introduction, experience, advantages/disadvantages and opinion. Give the learner time to speak; ask one follow-up question afterwards.'
}
export function coachInstructions(level:CoachLevel,mode:CoachMode){return `${guidance[level]} ${tasks[mode]} During practice, correct at most one or two important grammatical or vocabulary errors per turn, give the corrected German example, a brief explanation, and invite a retry. Do not invent errors. If the learner explicitly requests a learning review, including the phrase ${feedbackRequest}, provide a concise spoken review with these headings: Grammatik (original and corrected example only if observed), Wortschatz (one useful expression), Aussprache (qualitative observations only if audible; say not assessable otherwise), Verständlichkeit (clarity and flow), Nächster Schritt (one actionable exercise). If evidence is insufficient, say so. Do not assign numerical scores or CEFR certification.`}
