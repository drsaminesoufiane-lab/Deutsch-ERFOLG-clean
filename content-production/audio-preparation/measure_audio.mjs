import fs from 'node:fs'
import {readMonoWav,integratedLufs,truePeakDb} from './audio_dsp.mjs'
const pcm=readMonoWav(fs.readFileSync(process.argv[2]))
console.log(JSON.stringify({lufs:+integratedLufs(pcm).toFixed(2),true_peak_db:+truePeakDb(pcm).toFixed(2),seconds:+(pcm.length/24000).toFixed(2)}))
