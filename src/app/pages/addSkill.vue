<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import { useSkills } from '~/composables/useSkills'

const route = useRoute()
const skillName = ref('')
const category = ref('')
const description = ref('')
const selectedColor = ref('')
const showColorPalette = ref(false)
const statusMessage = ref('')
const skills = useSkills()
const isEditing = computed(() => route.query.id !== undefined)
const editingSkill = computed(() => {
  const queryId = route.query.id
  if (typeof queryId !== 'string' || queryId.trim() === '') return undefined

  const id = Number(queryId)
  if (!Number.isSafeInteger(id)) return undefined

  return skills.value.find(skill => skill.id === id)
})

const hexagonLabel = computed(() => {
  const trimmed = skillName.value.trim()
  return trimmed || '<Name>'
})

const colorPalette = [
  { name: 'Indigo', value: '#6366f1' },
  { name: 'Periwinkle', value: '#818cf8' },
  { name: 'Emerald', value: '#10b981' },
  { name: 'Amber', value: '#f59e0b' },
  { name: 'Rose', value: '#f43f5e' },
  { name: 'Sky', value: '#0ea5e9' },
]

/**
 * Lädt die gespeicherten Werte des Skills in das Formular.
 * So bleibt die Bearbeitung mit den aktuellen Daten verknüpft, auch wenn der
 * Skill-Bestand erst nach dem Mounten aus dem lokalen Speicher geladen wird.
 * @returns {void} Kein Rückgabewert
 */
function loadSkillForEditing() {
  if (!isEditing.value) return

  const skill = editingSkill.value
  if (!skill) {
    statusMessage.value = 'Skill not found.'
    return
  }

  if (skill.id === 0) {
    statusMessage.value = 'The root skill cannot be edited.'
    return
  }

  skillName.value = skill.name
  category.value = skill.category
  description.value = skill.description
  selectedColor.value = skill.borderColor
  statusMessage.value = ''
}

// Skills können nach dem ersten Render aus localStorage eintreffen; deshalb
// beobachten wir den gefundenen Datensatz und nicht nur die URL-Kennung.
watch(editingSkill, loadSkillForEditing, { immediate: true })

/**
 * Füllt das Formular mit den Beispieldaten einer Vorlage.
 * @returns {void} Kein Rückgabewert
 */
function useTemplate() {
  skillName.value = 'Fundamentals'
  category.value = 'General'
  description.value = 'Template for a new skill.'
  statusMessage.value = 'Template loaded.'
}

/**
 * Wechselt die Sichtbarkeit der Farbauswahl.
 * @returns {void} Kein Rückgabewert
 */
function toggleColorPalette() {
  showColorPalette.value = !showColorPalette.value
}

/**
 * Übernimmt die gewählte Farbe und schließt die Farbauswahl.
 * @param {{ name: string; value: string }} color Ausgewählte Farbe
 * @returns {void} Kein Rückgabewert
 */
function selectColor(color: { name: string; value: string }) {
  selectedColor.value = color.value
  showColorPalette.value = false
  statusMessage.value = `Color set to ${color.name}.`
}

/**
 * Setzt die Farbauswahl zurück auf die Standardfarbe.
 * @returns {void} Kein Rückgabewert
 */
function resetColor() {
  selectedColor.value = ''
  showColorPalette.value = false
  statusMessage.value = 'Color reset to default.'
}

/**
 * Ermittelt eine freie Position für einen neuen Skill-Knoten.
 * @returns {{ x: number; y: number }} Position in Prozent der Graphfläche
 */
function getNextSkillPosition(): { x: number; y: number } {
  const outerSkills = skills.value.filter(skill => skill.id !== 0)
  const positions = Array.from({ length: 8 }, (_, index) => {
    const angle = -Math.PI / 2 + index * Math.PI / 4
    return {
      x: 50 + Math.cos(angle) * 30,
      y: 50 + Math.sin(angle) * 30
    }
  })

  return positions.find(position =>
    outerSkills.every(skill => Math.hypot(skill.x - position.x, skill.y - position.y) >= 20)
  ) ?? positions[outerSkills.length % positions.length]!
}

/**
 * Validiert und erstellt oder aktualisiert einen Skill und kehrt danach zurück.
 * @returns {Promise<void>} Abgeschlossene Navigation nach dem Speichern
 */
async function saveSkill() {
  const name = skillName.value.trim()
  if (!name) {
    statusMessage.value = 'Please enter a skill name.'
    return
  }

  if (isEditing.value) {
    const skillToUpdate = editingSkill.value
    if (!skillToUpdate) {
      statusMessage.value = 'Skill not found.'
      return
    }
    if (skillToUpdate.id === 0) {
      statusMessage.value = 'The root skill cannot be edited.'
      return
    }

    // ID und Graphposition bleiben stabil; nur eine explizit gewählte Farbe
    // ersetzt die vorhandene, während "Reset" wie beim Anlegen Indigo setzt.
    skills.value = skills.value.map(skill => skill.id === skillToUpdate.id
      ? {
          ...skill,
          name,
          category: category.value.trim(),
          description: description.value.trim(),
          borderColor: selectedColor.value || '#6366f1',
        }
      : skill)

    await navigateTo('/')
    return
  }

  const maxId = skills.value.reduce((max, skill) => Math.max(max, skill.id), 0)
  const position = getNextSkillPosition()

  skills.value = [
    ...skills.value,
    {
      id: maxId + 1,
      name,
      category: category.value.trim(),
      description: description.value.trim(),
      borderColor: selectedColor.value || '#6366f1',
      x: position?.x,
      y: position?.y,
    },
  ]

  await navigateTo('/')
}

/**
 * Verwirft die Formulareingaben und kehrt zur Startseite zurück.
 * @returns {Promise<void>} Abgeschlossene Navigation nach dem Abbruch
 */
async function cancelEdit() {
  skillName.value = ''
  category.value = ''
  description.value = ''
  selectedColor.value = ''
  showColorPalette.value = false
  statusMessage.value = ''
  await navigateTo('/')
}
</script>

<template>
  <div class="homepage">
    <main class="main-content skill-main">
      <div class="skill-panel">
        <button type="button" class="skill-template-btn" @click="useTemplate">
          Use Template
        </button>

        <div class="skill-badge-section">
          <div class="skill-badge-row">
            <div
              class="skill-hexagon"
              :style="selectedColor ? { backgroundColor: selectedColor } : undefined"
              aria-label="Skill preview"
            >
              <span>{{ hexagonLabel }}</span>
            </div>

            <button type="button" class="skill-color-btn" @click="toggleColorPalette">
              Choose Color
            </button>
          </div>

          <div
            v-if="showColorPalette"
            class="skill-color-palette"
            role="group"
            aria-label="Color palette"
          >
            <button
              v-for="color in colorPalette"
              :key="color.value"
              type="button"
              class="skill-swatch"
              :class="{ 'is-active': selectedColor === color.value }"
              :style="{ backgroundColor: color.value }"
              :aria-label="color.name"
              :title="color.name"
              @click="selectColor(color)"
            />
            <button
              type="button"
              class="skill-swatch-reset"
              @click="resetColor"
            >
              Reset
            </button>
          </div>
        </div>

        <form class="skill-form" @submit.prevent="saveSkill">
          <div class="skill-field">
            <label for="skill-name">Skill Name:</label>
            <input
              id="skill-name"
              v-model="skillName"
              type="text"
              class="skill-input"
            />
          </div>

          <div class="skill-field">
            <label for="skill-category">Category</label>
            <input
              id="skill-category"
              v-model="category"
              type="text"
              class="skill-input"
            />
          </div>

          <div class="skill-field">
            <label for="skill-description">Description</label>
            <textarea
              id="skill-description"
              v-model="description"
              class="skill-textarea"
            />
          </div>

          <p v-if="statusMessage" class="skill-status" role="status">
            {{ statusMessage }}
          </p>

          <div class="skill-actions">
            <button
              type="submit"
              class="skill-action-btn"
              :aria-label="isEditing ? 'Update skill' : 'Save skill'"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                <polyline points="17 21 17 13 7 13 7 21" />
                <polyline points="7 3 7 8 15 8" />
              </svg>
            </button>

            <button
              type="button"
              class="skill-action-btn skill-cancel-btn"
              aria-label="Cancel"
              @click="cancelEdit"
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
                <line x1="15" y1="9" x2="9" y2="15" />
                <line x1="9" y1="9" x2="15" y2="15" />
              </svg>
            </button>
          </div>
        </form>
      </div>
    </main>

    <AppNavigation />
  </div>
</template>

<style scoped>
.skill-main {
  overflow: visible;
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 16px;
}

.skill-panel {
  width: 100%;
  max-width: 360px;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 16px;
  flex: 1;
}

.skill-template-btn {
  width: 100%;
  min-height: 44px;
  padding: 10px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  background-color: var(--color-background);
  color: var(--color-text);
  text-align: center;
  transition: transform 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.skill-template-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-secondary);
  background-color: var(--color-border);
}

.skill-badge-section {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 12px;
}

.skill-badge-row {
  width: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 20px;
}

.skill-hexagon {
  width: 112px;
  height: 102px;
  flex-shrink: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  padding: 10px;
  font-size: 0.95rem;
  font-weight: 500;
  line-height: 1.25;
  color: var(--color-text);
  background-color: var(--color-background);
  border: 1px solid var(--color-border);
  overflow-wrap: anywhere;
  clip-path: polygon(25% 5%, 75% 5%, 100% 50%, 75% 95%, 25% 95%, 0% 50%);
  transition: background-color 160ms ease;
}

.skill-color-btn {
  min-height: 44px;
  padding: 8px 14px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  background-color: transparent;
  color: var(--color-text);
  transition: transform 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.skill-color-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-secondary);
  background-color: var(--color-border);
}

.skill-color-palette {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background-color: var(--color-background);
}

.skill-swatch {
  width: 34px;
  height: 34px;
  border: 2px solid transparent;
  border-radius: 0;
  transition: transform 160ms ease, border-color 160ms ease;
}

.skill-swatch:hover {
  transform: scale(1.08);
}

.skill-swatch.is-active {
  border-color: var(--color-text);
  box-shadow: 0 0 0 2px var(--color-secondary);
}

.skill-swatch-reset {
  min-height: 34px;
  padding: 0 10px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  background-color: var(--color-surface);
  color: var(--color-text-muted);
  font-size: 0.85rem;
}

.skill-swatch-reset:hover {
  color: var(--color-text);
  border-color: var(--color-secondary);
}

.skill-form {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 14px;
  flex: 1;
}

.skill-field {
  width: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
}

.skill-field label {
  font-size: 0.9rem;
  color: var(--color-text-muted);
  text-align: center;
}

.skill-input,
.skill-textarea {
  width: 100%;
  max-width: 320px;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-small);
  background-color: var(--color-background);
  color: var(--color-text);
  font: inherit;
  font-size: 1rem;
  padding: 10px 12px;
}

.skill-input {
  text-align: center;
}

.skill-textarea {
  height: 112px;
  min-height: 112px;
  max-height: 112px;
  overflow-y: auto;
  resize: none;
  text-align: left;
}

.skill-status {
  margin: 0;
  font-size: 0.875rem;
  color: var(--color-secondary);
  text-align: center;
}

.skill-actions {
  width: 100%;
  max-width: 320px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: auto;
  padding-top: 8px;
}

.skill-action-btn {
  width: 56px;
  height: 56px;
  display: grid;
  place-items: center;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-medium);
  background-color: var(--color-background);
  color: var(--color-text);
  transition: transform 160ms ease, background-color 160ms ease, border-color 160ms ease;
}

.skill-action-btn:hover {
  transform: translateY(-2px);
  border-color: var(--color-secondary);
  background-color: var(--color-border);
}

.skill-cancel-btn {
  border-radius: 0;
}

.skill-action-btn svg {
  width: 28px;
  height: 28px;
}

.skill-template-btn:focus-visible,
.skill-color-btn:focus-visible,
.skill-swatch:focus-visible,
.skill-swatch-reset:focus-visible,
.skill-input:focus-visible,
.skill-textarea:focus-visible,
.skill-action-btn:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .skill-template-btn,
  .skill-hexagon,
  .skill-color-btn,
  .skill-swatch,
  .skill-action-btn {
    transition: none;
  }
}
</style>