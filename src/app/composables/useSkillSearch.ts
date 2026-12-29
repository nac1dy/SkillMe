import { computed } from 'vue'

interface Skill {
  id: string
  name: string
  description: string
}

export interface SkillCategory {
  id: string
  name: string
  skills: Skill[]
}

export type SearchMode = 'contains' | 'exact' | 'regex'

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
