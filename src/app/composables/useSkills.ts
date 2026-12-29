/**
 * Beschreibt einen Skill im Skill-Baum.
 */
export interface Skill {
  /** Eindeutige numerische Kennung. */
  id: number
  /** Anzeigename des Skills. */
  name: string
  /** Zugeordnete Kategorie. */
  category: string
  /** Ausführliche Beschreibung des Skills. */
  description: string
  /** Rahmenfarbe des Skill-Knotens als CSS-Farbwert. */
  borderColor: string
  /** Horizontale Position im Skill-Baum in Prozent. */
  x: number
  /** Vertikale Position im Skill-Baum in Prozent. */
  y: number
}

/**
 * Liefert den anwendungsweit geteilten Zustand der Skills.
 * @returns {import('vue').Ref<Skill[]>} Reaktiver Skill-Bestand
 */
export function useSkills() {
  return useState<Skill[]>('skills', () => [
    { id: 0, name: 'Ich', category: '', description: '', x: 50, y: 50, borderColor: '#6366f1' },
    { id: 1, name: 'Sport', category: '', description: '', x: 38, y: 36, borderColor: '#22c55e' },
    { id: 2, name: 'Karten', category: '', description: '', x: 62, y: 36, borderColor: '#f97316' },
    { id: 3, name: 'Kochen', category: '', description: '', x: 38, y: 64, borderColor: '#ec4899' }
  ])
}
