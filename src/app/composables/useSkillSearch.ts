export interface Skill {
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

// Add mock or API data here later without changing the Easy Search UI.
export const skillTree: SkillCategory[] = []

export function useSkillSearch() {
  const easyQuery = useState('skill-easy-search-query', () => '')
  const activeEasyQuery = useState('skill-easy-search-active-query', () => '')

  function searchSkills(
    query: string,
    mode: SearchMode = 'contains',
    categories: SkillCategory[] = skillTree,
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

  return { easyQuery, activeEasyQuery, searchSkills }
}
