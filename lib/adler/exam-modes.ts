export function isExamSimulationPath(pathname: string | null | undefined, search = ''): boolean {
  const path = (pathname || '').split('?')[0]
  if (path === '/espace-etudiant/examens/session/simulation' || path.startsWith('/espace-etudiant/examens/session/simulation/')) return true
  // Catalog Sprechen tasks hand off to the speaking trainer with an attempt ID.
  // That remains an exam flow: neither ADLER Hub tool may be available there.
  return path === '/espace-etudiant/speaking-training/session' && new URLSearchParams(search).has('attempt')
}

export function isExamSessionPath(pathname: string | null | undefined): boolean {
  const path = (pathname || '').split('?')[0]
  return path === '/espace-etudiant/examens/session' || path.startsWith('/espace-etudiant/examens/session/') || path === '/espace-etudiant/speaking-training/session' || path.startsWith('/espace-etudiant/speaking-training/session/')
}

export function canShowExamReaction(pathname: string | null | undefined, mode: string | null | undefined, routeMode: string | null | undefined): boolean {
  return mode === 'practice' && routeMode === 'training' && !isExamSimulationPath(pathname)
}
