import { computed } from 'vue'

/** Einzelner Skill, der in Suchergebnissen angezeigt werden kann. */
interface Skill {
  /** String-Kennung des Skills. */
  id: string
  /** Anzeigename des Skills. */
  name: string
  /** Beschreibung des Skills. */
  description: string
}

/** Gruppierung der Skills nach Kategorie. */
export interface SkillCategory {
  /** Eindeutige Kennung der Kategorie. */
  id: string
  /** Anzeigename der Kategorie. */
  name: string
  /** Skills dieser Kategorie. */
  skills: Skill[]
}

/** Unterstützte Vergleichsarten der Skill-Suche. */
export type SearchMode = 'contains' | 'exact' | 'regex'

/**
 * Erstellt den kategorisierten Suchindex und stellt Suchzustand sowie Suchfunktion bereit.
 * @returns {{ easyQuery: import('vue').Ref<string>; activeEasyQuery: import('vue').Ref<string>; searchSkills: (query: string, mode?: SearchMode, categories?: SkillCategory[]) => { categories: SkillCategory[]; error: string }; skillTree: import('vue').ComputedRef<SkillCategory[]> }} Suchzustand, Suchfunktion und kategorisierte Skills
 */
export function useSkillSearch() {
  const skills = useSkills()
  const skillTree = computed<SkillCategory[]>(() => {
    const categories = new Map<string, SkillCategory>()

    for (const skill of skills.value) {
      const name = skill.category.trim() || 'Ohne Kategorie'
      let category = categories.get(name)

      if (!category) {
        category = { id: name, name, skills: [] }
        categories.set(name, category)
      }

      category.skills.push({
        id: String(skill.id),
        name: skill.name,
        description: skill.description,
      })
    }

    return Array.from(categories.values())
  })
  const easyQuery = useState('skill-easy-search-query', () => '')
  const activeEasyQuery = useState('skill-easy-search-active-query', () => '')

  /**
   * Sucht Skills nach Name oder Beschreibung und gruppiert Treffer nach Kategorie.
   * @param {string} query Suchbegriff
   * @param {SearchMode} [mode='contains'] Vergleichsart
   * @param {SkillCategory[]} [categories=skillTree.value] Zu durchsuchende Kategorien
   * @returns {{ categories: SkillCategory[]; error: string }} Treffer und gegebenenfalls eine Fehlermeldung
   */
  function searchSkills(
    query: string,
    mode: SearchMode = 'contains',
    categories: SkillCategory[] = skillTree.value,
  ) {
    const trimmedQuery = query.trim()
    if (!trimmedQuery) {
      return { categories: [] as SkillCategory[], error: '' }
    }

    const normalizedQuery = trimmedQuery.toLocaleLowerCase()
    let expression: RegExp | undefined

    if (mode === 'regex') {
      try {
        expression = new RegExp(trimmedQuery, 'i')
      } catch {
        return {
          categories: [] as SkillCategory[],
          error: 'Der reguläre Ausdruck ist ungültig.',
        }
      }
    }

    const matchingCategories = categories
      .map(category => ({
        ...category,
        skills: category.skills.filter(skill => {
          const searchableValues = [skill.name, skill.description]
          return searchableValues.some(value => {
            if (expression) return expression.test(value)
            if (mode === 'exact') return value.toLocaleLowerCase() === normalizedQuery
            return value.toLocaleLowerCase().includes(normalizedQuery)
          })
        }),
      }))
      .filter(category => category.skills.length > 0)

    return { categories: matchingCategories, error: '' }
  }

  return { easyQuery, activeEasyQuery, searchSkills, skillTree }
}
