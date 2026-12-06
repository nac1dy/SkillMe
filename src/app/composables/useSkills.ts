export interface Skill {
  id: number
  name: string
  category: string
  description: string
  borderColor: string
  x: number
  y: number
}

export function useSkills() {
  return useState<Skill[]>('skills', () => [
    { id: 0, name: 'Ich', category: '', description: '', x: 50, y: 50, borderColor: '#6366f1' },
    { id: 1, name: 'Sport', category: '', description: '', x: 38, y: 36, borderColor: '#22c55e' },
    { id: 2, name: 'Karten', category: '', description: '', x: 62, y: 36, borderColor: '#f97316' },
    { id: 3, name: 'Kochen', category: '', description: '', x: 38, y: 64, borderColor: '#ec4899' }
  ])
}
