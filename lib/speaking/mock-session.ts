import type {
  SpeakingConfig,
  SpeakingMessage,
  SpeakingStatus,
} from './types'

export function createMockSession(config: SpeakingConfig) {
  const firstMessage: SpeakingMessage = {
    role: 'examiner',
    text:
      config.level === 'B1'
        ? `Guten Tag! Heute sprechen wir über das Thema: ${config.topic}. Bitte stellen Sie sich zuerst kurz vor.`
        : `Guten Tag! Unser heutiges Gesprächsthema lautet: ${config.topic}. Wie ist Ihre persönliche Meinung dazu?`,
    timestamp: Date.now(),
  }

  let status: SpeakingStatus = 'listening'

  return {
    firstMessage,

    getStatus(): SpeakingStatus {
      return status
    },

    setStatus(nextStatus: SpeakingStatus) {
      status = nextStatus
    },

    createStudentMessage(text: string): SpeakingMessage {
      return {
        role: 'student',
        text,
        timestamp: Date.now(),
      }
    },
  }
}