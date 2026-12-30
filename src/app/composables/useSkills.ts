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
const storageKey = 'skillme-skills'

export function useSkills() {
  const skills = useState<Skill[]>('skills', () => [
    { id: 0, name: 'Ich', category: '', description: '', x: 50, y: 50, borderColor: '#6366f1' },
    { id: 1, name: 'Sport', category: '', description: '', x: 38, y: 36, borderColor: '#22c55e' },
    { id: 2, name: 'Karten', category: '', description: '', x: 62, y: 36, borderColor: '#f97316' },
    { id: 3, name: 'Kochen', category: '', description: '', x: 38, y: 64, borderColor: '#ec4899' }
  ])

  const storageLoaded = useState('skills-storage-loaded', () => false)
  const storageWritable = useState('skills-storage-writable', () => true)

  if (import.meta.client) {
    onMounted(() => {
      if (storageLoaded.value) return

      try {
        const savedSkills = localStorage.getItem(storageKey)
        if (savedSkills !== null) {
          const parsedSkills: unknown = JSON.parse(savedSkills)
          if (!isSkillArray(parsedSkills)) {
            storageWritable.value = false
            console.error('Gespeicherte Skills haben ein ungültiges Format.')
          } else {
            skills.value = parsedSkills
          }
        }
      } catch (error) {
        storageWritable.value = false
        console.error('Gespeicherte Skills konnten nicht geladen werden.', error)
      }

      storageLoaded.value = true
    })

    // Der gemeinsame Watcher persistiert auch Bearbeitungen, weil sie den Skill-Bestand ersetzen.
    watch(skills, (value) => {
      if (!storageLoaded.value || !storageWritable.value) return

      try {
        localStorage.setItem(storageKey, JSON.stringify(value))
      } catch (error) {
        storageWritable.value = false
        console.error('Skills konnten nicht gespeichert werden.', error)
      }
    }, { deep: true })
  }

  return skills
}

function isSkillArray(value: unknown): value is Skill[] {
  return Array.isArray(value) && value.every((skill) => {
    if (typeof skill !== 'object' || skill === null) return false

    const candidate = skill as Record<string, unknown>
    return (
      Number.isInteger(candidate.id)
      && typeof candidate.name === 'string'
      && typeof candidate.category === 'string'
      && typeof candidate.description === 'string'
      && typeof candidate.borderColor === 'string'
      && typeof candidate.x === 'number'
      && Number.isFinite(candidate.x)
      && typeof candidate.y === 'number'
      && Number.isFinite(candidate.y)
    )
  })
}
