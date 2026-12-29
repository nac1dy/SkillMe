<script setup lang="ts">
import { ref } from 'vue'
import {
  useAppSettings,
  type AppFont,
  type AppTheme,
} from '../composables/useAppSettings'
import {
  useSkills,
  type Skill,
} from '../composables/useSkills'

/** Unterstützte Dateiformate für den Skill-Export. */
type ExportFormat = 'json' | 'csv'

const { settings } = useAppSettings()
const skills = useSkills()

const themes: { id: AppTheme, label: string, description: string, swatch: string }[] = [
  { id: 'light', label: 'Hell', description: 'Klar und freundlich', swatch: 'settings-theme-option__swatch--light' },
  { id: 'dark', label: 'Dunkel', description: 'Angenehm bei wenig Licht', swatch: 'settings-theme-option__swatch--dark' },
]

const fonts: { id: AppFont, label: string, preview: string }[] = [
  { id: 'system', label: 'System', preview: 'Aa' },
  { id: 'serif', label: 'Serif', preview: 'Aa' },
  { id: 'mono', label: 'Monospace', preview: 'Aa' },
]

const exportFormat = ref<ExportFormat>('json')
const exportStatus = ref('')

/**
 * Erstellt den gemeinsamen Dateninhalt für JSON- und CSV-Exporte.
 * @returns {{ exportedAt: string; app: string; skillCount: number; skills: Skill[] }} Exportdaten mit Zeitstempel und Skills
 */
function buildSkillsExportPayload() {
  return {
    exportedAt: new Date().toISOString(),
    app: 'SkillMe',
    skillCount: skills.value.length,
    skills: skills.value,
  }
}

/**
 * Maskiert einen Wert als CSV-Feld und umschließt ihn mit Anführungszeichen.
 * @param {unknown} value Zu maskierender Wert
 * @returns {string} Maskiertes CSV-Feld
 */
function escapeCsvValue(value: unknown): string {
  const str = String(value ?? '')
  const escaped = str.replaceAll('"', '""')
  return `"${escaped}"`
}

/**
 * Serialisiert den aktuellen Skill-Bestand im ausgewählten Exportformat.
 * @param {ExportFormat} format Gewünschtes Exportformat
 * @returns {{ content: string; mimeType: string; extension: string; count: number }} Dateiinhalt und Metadaten des Exports
 */
function formatSkillsExportData(format: ExportFormat): { content: string, mimeType: string, extension: string, count: number } {
  const payload = buildSkillsExportPayload()

  if (format === 'csv') {
    const headers: (keyof Skill)[] = ['id', 'name', 'category', 'description', 'borderColor', 'x', 'y']
    const skillRows = payload.skills.map(skill => headers.map(key => skill[key] ?? ''))
    const content = [headers, ...skillRows]
      .map(row => row.map(escapeCsvValue).join(','))
      .join('\n')

    return {
      content,
      mimeType: 'text/csv;charset=utf-8;',
      extension: 'csv',
      count: payload.skills.length,
    }
  }

  return {
    content: JSON.stringify(payload, null, 2),
    mimeType: 'application/json;charset=utf-8;',
    extension: 'json',
    count: payload.skills.length,
  }
}

/**
 * Lädt den formatierten Export als Datei herunter.
 * @returns {void} Kein Rückgabewert
 */
function downloadExport() {
  if (!import.meta.client) return

  const { content, mimeType, extension, count } = formatSkillsExportData(exportFormat.value)
  const blob = new Blob([content], { type: mimeType })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  const datePart = new Date().toISOString().slice(0, 10)

  link.href = url
  link.download = `skillme-skills-${datePart}.${extension}`
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)

  exportStatus.value = `${count} Skill(s) als ${extension.toUpperCase()} heruntergeladen.`
}

/**
 * Kopiert den formatierten Export in die Zwischenablage.
 * @returns {Promise<void>} Abgeschlossener Kopiervorgang
 */
async function copyExportToClipboard() {
  if (!import.meta.client || !navigator.clipboard) return

  const { content, extension, count } = formatSkillsExportData(exportFormat.value)
  await navigator.clipboard.writeText(content)
  exportStatus.value = `${count} Skill(s) als ${extension.toUpperCase()} in die Zwischenablage kopiert.`
}
</script>

<template>
  <div class="homepage">
    <main class="main-content settings-page">
      <header class="settings-page__heading">
        <p class="widget-card__eyebrow">SkillMe</p>
        <h1 class="widget-card__title">Einstellungen</h1>
        <p class="widget-card__description">Passe SkillMe an deine Vorlieben an.</p>
      </header>

      <section class="widget-card settings-card" aria-labelledby="appearance-title">
        <header class="widget-card__header">
          <div>
            <p class="widget-card__eyebrow">Darstellung</p>
            <h2 id="appearance-title" class="widget-card__title">Farbmodus</h2>
            <p class="widget-card__description">Wähle das Erscheinungsbild der App.</p>
          </div>
          <span class="settings-section-icon" aria-hidden="true">◐</span>
        </header>
        <div class="widget-card__content">
          <div class="settings-choice-grid">
            <button
              v-for="theme in themes"
              :key="theme.id"
              type="button"
              class="settings-theme-option"
              :class="{ 'settings-theme-option--selected': settings.theme === theme.id }"
              :aria-pressed="settings.theme === theme.id"
              @click="settings.theme = theme.id"
            >
              <span class="settings-theme-option__swatch" :class="theme.swatch" aria-hidden="true" />
              <span class="settings-theme-option__copy">
                <strong>{{ theme.label }}</strong>
                <small>{{ theme.description }}</small>
              </span>
              <span v-if="settings.theme === theme.id" class="settings-selected-mark" aria-label="Ausgewählt">
                ✓
              </span>
            </button>
          </div>
        </div>
      </section>

      <section class="widget-card settings-card" aria-labelledby="font-title">
        <header class="widget-card__header">
          <div>
            <p class="widget-card__eyebrow">Lesbarkeit</p>
            <h2 id="font-title" class="widget-card__title">Schriftart</h2>
            <p class="widget-card__description">Wähle eine Schrift für die gesamte App.</p>
          </div>
          <span class="settings-section-icon" aria-hidden="true">Aa</span>
        </header>
        <div class="widget-card__content">
          <div class="settings-font-list" role="group" aria-label="Schriftart auswählen">
            <button
              v-for="font in fonts"
              :key="font.id"
              type="button"
              class="settings-font-option"
              :class="[
                `settings-font-option--${font.id}`,
                { 'settings-font-option--selected': settings.font === font.id },
              ]"
              :aria-pressed="settings.font === font.id"
              @click="settings.font = font.id"
            >
              <span class="settings-font-option__preview">{{ font.preview }}</span>
              <span class="settings-font-option__label">{{ font.label }}</span>
              <span v-if="settings.font === font.id" class="settings-selected-mark" aria-label="Ausgewählt">
                ✓
              </span>
            </button>
          </div>
        </div>
      </section>

      <section class="widget-card settings-card" aria-labelledby="easy-search-title">
        <header class="widget-card__header">
          <div>
            <p class="widget-card__eyebrow">Schnellzugriff</p>
            <h2 id="easy-search-title" class="widget-card__title">Easy Search</h2>
            <p class="widget-card__description">
              Suche direkt auf der Startseite mit einem einfachen Eingabefeld.
              Deaktiviert führt die Suche zur Seite mit erweiterten Optionen.
            </p>
          </div>
          <span class="settings-section-icon" aria-hidden="true">⌕</span>
        </header>
        <div class="widget-card__content settings-toggle-row">
          <div>
            <strong>Easy Search aktivieren</strong>
            <p class="widget-card__detail">Die Lupe auf der Startseite öffnet ein Such-Popup.</p>
          </div>
          <label class="settings-switch">
            <input v-model="settings.easySearch" type="checkbox" aria-label="Easy Search aktivieren">
            <span class="settings-switch__track" aria-hidden="true" />
          </label>
        </div>
      </section>

      <section class="widget-card settings-card" aria-labelledby="export-title">
        <header class="widget-card__header">
          <div>
            <p class="widget-card__eyebrow">Daten</p>
            <h2 id="export-title" class="widget-card__title">Skills exportieren</h2>
            <p class="widget-card__description">
              Exportiere deine Skills als CSV-Tabelle oder JSON-Datei.
            </p>
          </div>
        </header>

        <div class="widget-card__content">
          <div class="settings-font-list" role="group" aria-label="Exportformat wählen">
            <button
              type="button"
              class="settings-font-option"
              :class="{ 'settings-font-option--selected': exportFormat === 'json' }"
              :aria-pressed="exportFormat === 'json'"
              @click="exportFormat = 'json'"
            >
              <span class="settings-font-option__preview">JSON</span>
              <span class="settings-font-option__label">JSON-Datei</span>
              <span v-if="exportFormat === 'json'" class="settings-selected-mark" aria-label="Ausgewählt">
                ✓
              </span>
            </button>

            <button
              type="button"
              class="settings-font-option"
              :class="{ 'settings-font-option--selected': exportFormat === 'csv' }"
              :aria-pressed="exportFormat === 'csv'"
              @click="exportFormat = 'csv'"
            >
              <span class="settings-font-option__preview">CSV</span>
              <span class="settings-font-option__label">CSV-Tabelle</span>
              <span v-if="exportFormat === 'csv'" class="settings-selected-mark" aria-label="Ausgewählt">
                ✓
              </span>
            </button>
          </div>

          <div class="settings-choice-grid">
            <button
              type="button"
              class="settings-theme-option"
              @click="downloadExport"
            >
              <span class="settings-theme-option__copy">
                <strong>Export herunterladen</strong>
                <small>Speichert deine Skills als Datei</small>
              </span>
            </button>

            <button
              type="button"
              class="settings-theme-option"
              @click="copyExportToClipboard"
            >
              <span class="settings-theme-option__copy">
                <strong>In Zwischenablage kopieren</strong>
                <small>Kopiert die exportierten Skills direkt</small>
              </span>
            </button>
          </div>

          <p v-if="exportStatus" class="widget-card__detail" role="status">
            {{ exportStatus }}
          </p>
        </div>
      </section>
    </main>

    <AppNavigation />
  </div>
</template>