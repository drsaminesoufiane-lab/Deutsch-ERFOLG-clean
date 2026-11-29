// Dates confirmées à renseigner avant le déploiement (format YYYY-MM-DD).
// Les fêtes fixes sont déjà dans calendar.tsx. Pour Ramadan, utiliser un intervalle inclusif.
export const confirmedDates: Record<string, {start:string;end:string}[]> = {
 ramadan: [], fitr: [], adha: [], hijri: [], mawlid: [], oktoberfest: [],
}
export const globalFestivalsEnabled = true
