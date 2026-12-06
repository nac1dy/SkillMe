export type AppTheme = 'light' | 'dark'
export type AppFont = 'system' | 'serif' | 'mono'

export interface AppSettings {
  theme: AppTheme
  font: AppFont
  easySearch: boolean
}

const storageKey = 'skillme-settings'

export function useAppSettings() {
  const settings = useState<AppSettings>('skillme-settings', () => ({
    theme: 'dark',
    font: 'system',
    easySearch: false,
  }))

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

function isAppSettings(value: unknown): value is AppSettings {
  if (typeof value !== 'object' || value === null) return false

  const candidate = value as Record<string, unknown>
  return (
    (candidate.theme === 'light' || candidate.theme === 'dark')
    && (candidate.font === 'system' || candidate.font === 'serif' || candidate.font === 'mono')
    && typeof candidate.easySearch === 'boolean'
  )
}
