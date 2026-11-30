export type VoiceGender = 'male' | 'female'

export type SpeakingStatus =
  | 'idle'
  | 'connecting'
  | 'listening'
  | 'speaking'
  | 'finished'
  | 'error'

export interface SpeakingConfig {
  level: 'B1' | 'B2'
  topic: string
  voiceGender: VoiceGender
  duration: number
}

export interface SpeakingMessage {
  role: 'student' | 'examiner'
  text: string
  timestamp: number
}