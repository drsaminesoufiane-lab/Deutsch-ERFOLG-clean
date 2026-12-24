'use client'
import {Maximize2,Minimize2,Timer} from 'lucide-react'
import styles from './center.module.css'
export function ExamHeader({title,subtitle,mode,progress,total,seconds,fullscreen,onFullscreen,modeLabel,progressLabel,fullscreenLabel}:{title:string;subtitle:string;mode:string;progress:number;total:number;seconds:number|null;fullscreen:boolean;onFullscreen:()=>void;modeLabel:string;progressLabel:string;fullscreenLabel:string}){
 return <header className={styles.examHeader}>
  <div className={styles.headerTop}><div className={styles.headerTitle}><small>{subtitle}</small><h1>{title}</h1></div>
   <div className={styles.headerTools}><span className={styles.modeTag}>{modeLabel}</span>{seconds!==null&&<span className={styles.clock}><Timer size={16}/><b role="timer">{String(Math.floor(seconds/60)).padStart(2,'0')}:{String(seconds%60).padStart(2,'0')}</b></span>}<button className={styles.squareButton} onClick={onFullscreen} aria-label={fullscreenLabel} title={fullscreenLabel}>{fullscreen?<Minimize2 size={17}/>:<Maximize2 size={17}/>}</button></div>
  </div>
  <div className={styles.progressLine}><span className={styles.progressTrack}><i style={{width:(total?Math.min(100,progress*100/total):0)+'%'}}/></span><small>{progressLabel} · {progress}/{total}</small></div>
 </header>
}
