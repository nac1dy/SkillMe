<script setup lang="ts">
import {
  useAppSettings,
  type AppFont,
  type AppTheme,
} from '../composables/useAppSettings'

const { settings } = useAppSettings()

const themes: { id: AppTheme, label: string, description: string, swatch: string }[] = [
  { id: 'light', label: 'Hell', description: 'Klar und freundlich', swatch: 'settings-theme-option__swatch--light' },
  { id: 'dark', label: 'Dunkel', description: 'Angenehm bei wenig Licht', swatch: 'settings-theme-option__swatch--dark' },
]

const fonts: { id: AppFont, label: string, preview: string }[] = [
  { id: 'system', label: 'System', preview: 'Aa' },
  { id: 'serif', label: 'Serif', preview: 'Aa' },
  { id: 'mono', label: 'Monospace', preview: 'Aa' },
]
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

    </main>

    <AppNavigation />
  </div>
</template>
