import { mount, flushPromises } from '@vue/test-utils'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { computed, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import SkillForm from '../app/pages/addSkill.vue'
import SkillGraph from '../app/components/SkillGraph.vue'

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
  current: { value: [] as TestSkill[] },
}))
const mockRoute = vi.hoisted(() => ({
  query: { id: '2' },
}))
const mockNavigateTo = vi.hoisted(() => vi.fn())

vi.mock('~/composables/useSkills', () => ({
  useSkills: () => mockSkills.current,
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

// Position und Farbe sind absichtlich Teil des Fixtures: beim Editieren dürfen
// sie sich nicht wie beim Anlegen eines neuen Knotens verändern.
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
    mockSkills.current = ref(structuredClone(initialSkills))
    mockRoute.query.id = '2'
    mockNavigateTo.mockReset()
    vi.stubGlobal('useRoute', () => mockRoute)
    vi.stubGlobal('navigateTo', mockNavigateTo)
    vi.stubGlobal('useSkills', () => mockSkills.current)
    vi.stubGlobal('computed', computed)
    vi.stubGlobal('onBeforeUnmount', onBeforeUnmount)
    vi.stubGlobal('onMounted', onMounted)
    vi.stubGlobal('ref', ref)
    vi.stubGlobal('watch', watch)
    vi.stubGlobal('ResizeObserver', class {
      observe() {}
      disconnect() {}
    })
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

    expect(mockSkills.current.value).toHaveLength(2)
    expect(mockSkills.current.value[1]).toEqual({
      ...initialSkills[1],
      name: 'Bouldern',
      category: 'Sport',
      description: 'Technik trainieren.',
    })
    expect(mockNavigateTo).toHaveBeenCalledWith('/')
  })

  it('setzt die Skill-Farbe beim Zurücksetzen auf Indigo', async () => {
    const wrapper = mountSkillForm()
    await wrapper.get('.skill-color-btn').trigger('click')
    await wrapper.get('.skill-swatch-reset').trigger('click')
    await wrapper.get('form').trigger('submit')

    expect(mockSkills.current.value[1].borderColor).toBe('#6366f1')
  })

  it('öffnet aus den Skill-Details genau den ausgewählten Skill zum Bearbeiten', async () => {
    const wrapper = mount(SkillGraph)
    const skillNodes = wrapper.findAll('.skill-node')
    expect(skillNodes).toHaveLength(2)
    await skillNodes[1].trigger('click')

    await wrapper.get('.skill-details__button').trigger('click')

    expect(mockNavigateTo).toHaveBeenCalledWith('/addSkill?id=2')
  })

  it('bietet für den Root-Skill Ich keine Bearbeitungsaktion an', async () => {
    const wrapper = mount(SkillGraph)
    await wrapper.findAll('.skill-node')[0].trigger('click')

    expect(wrapper.find('.skill-details__button').exists()).toBe(false)
  })

  it('verhindert die Bearbeitung von Ich auch bei direktem Formularaufruf', async () => {
    mockRoute.query.id = '0'
    const wrapper = mountSkillForm()
    await wrapper.get('#skill-name').setValue('Anderer Name')

    await wrapper.get('form').trigger('submit')

    expect(wrapper.get('[role="status"]').text()).toContain('The root skill cannot be edited.')
    expect(mockSkills.current.value).toEqual(initialSkills)
    expect(mockNavigateTo).not.toHaveBeenCalled()
  })

  it('legt bei einer unbekannten Kennung keinen neuen Skill an', async () => {
    mockRoute.query.id = '999'
    const wrapper = mountSkillForm()
    await wrapper.get('#skill-name').setValue('Unbekannt')

    await wrapper.get('form').trigger('submit')

    expect(wrapper.get('[role="status"]').text()).toContain('Skill not found.')
    expect(mockSkills.current.value).toEqual(initialSkills)
    expect(mockNavigateTo).not.toHaveBeenCalled()
  })

  it('speichert keine Änderungen, wenn der Name leer ist', async () => {
    const wrapper = mountSkillForm()
    await wrapper.get('#skill-name').setValue('   ')

    await wrapper.get('form').trigger('submit')

    expect(wrapper.get('[role="status"]').text()).toContain('Please enter a skill name.')
    expect(mockSkills.current.value).toEqual(initialSkills)
    expect(mockNavigateTo).not.toHaveBeenCalled()
  })
})
