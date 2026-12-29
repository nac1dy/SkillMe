/** Verfügbare Farbmodi der Anwendung. */
export type AppTheme = 'light' | 'dark'

/** Verfügbare Schriftarten der Anwendung. */
export type AppFont = 'system' | 'serif' | 'mono'

/** Benutzereinstellungen für Darstellung und Suche. */
export interface AppSettings {
  /** Aktiver Farbmodus. */
  theme: AppTheme
  /** Aktive Schriftart. */
  font: AppFont
  /** Aktiviert die vereinfachte Suche auf der Startseite. */
  easySearch: boolean
}

const storageKey = 'skillme-settings'

/**
 * Stellt den reaktiven Einstellungszustand bereit und synchronisiert ihn mit dem Browser.
 * @returns {{ settings: import('vue').Ref<AppSettings> }} Reaktive Anwendungseinstellungen
 */
export function useAppSettings() {
  const settings = useState<AppSettings>('skillme-settings', () => ({
    theme: 'dark',
    font: 'system',
    easySearch: false,
  }))

  /**
   * Überträgt Farbmodus und Schriftart auf das Dokument des Browsers.
   * @returns {void} Kein Rückgabewert
   */
  function applySettings() {
    if (!import.meta.client) return

    document.documentElement.dataset.theme = settings.value.theme
    document.documentElement.dataset.font = settings.value.font
  }

  if (import.meta.client) {
    onMounted(() => {
      const savedSettings = localStorage.getItem(storageKey)
      if (savedSettings) {
        const parsedSettings: unknown = JSON.parse(savedSettings)
        if (isAppSettings(parsedSettings)) {
          settings.value = parsedSettings
        }
      }

      applySettings()
    })

    watch(settings, (value) => {
      localStorage.setItem(storageKey, JSON.stringify(value))
      applySettings()
    }, { deep: true })
  }

  return { settings }
}

/**
 * Prüft, ob ein unbekannter Wert alle erforderlichen Anwendungseinstellungen enthält.
 * @param {unknown} value Zu prüfender Wert
 * @returns {value is AppSettings} Gibt an, ob der Wert gültige Anwendungseinstellungen darstellt
 */
function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== 'object' || value === null) return false

  const candidate = value as Record<string, unknown>
  return (
    (candidate.theme === 'light' || candidate.theme === 'dark')
    && (candidate.font === 'system' || candidate.font === 'serif' || candidate.font === 'mono')
    && typeof candidate.easySearch === 'boolean'
  )
}
