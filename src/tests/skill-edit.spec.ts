import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import SkillForm from '../app/pages/addSkill.vue'

interface TestSkill {
  id: number
  name: string
  category: string
  description: string
  borderColor: string
  x: number
  y: number
}

const mockSkills = vi.hoisted(() => ({
  value: [] as TestSkill[],
}))
const mockRoute = vi.hoisted(() => ({
  query: { id: '2' },
}))
const mockNavigateTo = vi.hoisted(() => vi.fn())

vi.mock('~/composables/useSkills', () => ({
  useSkills: () => mockSkills,
}))

const initialSkills: TestSkill[] = [
  {
    id: 0,
    name: 'Ich',
    category: '',
    description: '',
    borderColor: '#6366f1',
    x: 50,
    y: 50,
  },
  {
    id: 2,
    name: 'Klettern',
    category: 'Sport',
    description: 'Sicher am Fels werden.',
    borderColor: '#22c55e',
    x: 38,
    y: 36,
  },
]

function mountSkillForm() {
  return mount(SkillForm, {
    global: {
      stubs: {
        AppNavigation: true,
      },
    },
  })
}

describe('Skill bearbeiten', () => {
  beforeEach(() => {
    mockSkills.value = structuredClone(initialSkills)
    mockRoute.query.id = '2'
    mockNavigateTo.mockReset()
    vi.stubGlobal('useRoute', () => mockRoute)
    vi.stubGlobal('navigateTo', mockNavigateTo)
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('füllt das Formular mit den gespeicherten Skill-Daten', () => {
    const wrapper = mountSkillForm()

    expect(wrapper.get('#skill-name').element).toHaveProperty('value', 'Klettern')
    expect(wrapper.get('#skill-category').element).toHaveProperty('value', 'Sport')
    expect(wrapper.get('#skill-description').element).toHaveProperty(
      'value',
      'Sicher am Fels werden.',
    )
  })

  it('aktualisiert Name, Kategorie und Beschreibung desselben Skills', async () => {
    const wrapper = mountSkillForm()
    await wrapper.get('#skill-name').setValue('  Bouldern  ')
    await wrapper.get('#skill-category').setValue('  Sport  ')
    await wrapper.get('#skill-description').setValue('  Technik trainieren.  ')

    await wrapper.get('form').trigger('submit')
    await flushPromises()

    expect(mockSkills.value).toHaveLength(2)
    expect(mockSkills.value[1]).toEqual({
      ...initialSkills[1],
      name: 'Bouldern',
      category: 'Sport',
      description: 'Technik trainieren.',
    })
    expect(mockNavigateTo).toHaveBeenCalledWith('/')
  })

  it('speichert keine Änderungen, wenn der Name leer ist', async () => {
    const wrapper = mountSkillForm()
    await wrapper.get('#skill-name').setValue('   ')

    await wrapper.get('form').trigger('submit')

    expect(wrapper.get('[role="status"]').text()).toContain('Please enter a skill name.')
    expect(mockSkills.value).toEqual(initialSkills)
    expect(mockNavigateTo).not.toHaveBeenCalled()
  })
})
