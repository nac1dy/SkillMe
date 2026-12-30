<script setup lang="ts">
import { computed, ref } from 'vue'
import { useAppSettings } from '../composables/useAppSettings'
import { useSkillSearch } from '../composables/useSkillSearch'

const { easyQuery, activeEasyQuery, searchSkills, skillTree } = useSkillSearch()
const { settings } = useAppSettings()
const easySearchOpen = ref(false)

const easySearchResults = computed(() =>
  searchSkills(easyQuery.value),
)
const easySearchSkillCount = computed(() =>
  easySearchResults.value.categories.reduce((count, category) => count + category.skills.length, 0),
)
const appliedEasySearchResults = computed(() =>
  searchSkills(activeEasyQuery.value),
)
const matchedSkillIds = computed(() =>
  appliedEasySearchResults.value.categories.flatMap(category => category.skills.map(skill => skill.id)),
)
const selectedSkillId = ref<string | undefined>(undefined)

/**
- Öffnet die Easy-Search-Ansicht oder navigiert zur erweiterten Suche.
- @returns {void | Promise<void>} Navigationsvorgang, falls die erweiterte Suche geöffnet wird
 */
function openSearch() {
  if (settings.value.easySearch) {
    easySearchOpen.value = true
    return
  }

  return navigateTo('/search')
}

/**
- Übernimmt die Easy-Search-Abfrage und wählt einen einzelnen Treffer direkt aus.
- @returns {void} Kein Rückgabewert
 */
function runEasySearch() {
  const query = easyQuery.value.trim()
  const matches = searchSkills(query).categories.flatMap(category => category.skills)
  const firstMatch = matches.length === 1 ? matches[0] : undefined

  activeEasyQuery.value = query
  selectedSkillId.value = firstMatch ? String(firstMatch.id) : undefined
  easySearchOpen.value = false
}
</script>

<template>
  <div class="homepage">
    <main class="main-content home-main">
      <header class="home-heading">
        <p class="widget-card__eyebrow">SkillMe</p>
        <h1 class="widget-card__title">Dein Skill-Baum</h1>
        <p class="widget-card__description">Entdecke Skills und baue dein Wissen aus.</p>
      </header>

      <p v-if="skillTree.length === 0" class="search-status" role="status">
        Skills werden hier angezeigt, sobald Daten hinterlegt sind.
      </p>
      <p v-else-if="activeEasyQuery && matchedSkillIds.length === 0" class="search-status" role="status">
        Keine Skills für „{{ activeEasyQuery }}“ gefunden.
      </p>

      <SkillGraph
        v-if="skillTree.length > 0"
        :matched-skill-ids="matchedSkillIds"
        :selected-skill-id="selectedSkillId"
        :search-active="Boolean(activeEasyQuery)"
      />

      <button class="search-button" type="button" aria-label="Skills suchen" @click="openSearch">
        <svg
          class="search-button__icon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="8" />
          <line x1="21" y1="21" x2="16.65" y2="16.65" />
        </svg>
      </button>

      <NuxtLink to="/addSkill" class="add-button" aria-label="Skill hinzufügen">
        <svg
          class="add-button__icon"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          stroke-linecap="round"
          stroke-linejoin="round"
          aria-hidden="true"
        >
          <line x1="12" y1="5" x2="12" y2="19" />
          <line x1="5" y1="12" x2="19" y2="12" />
        </svg>
      </NuxtLink>

      <div v-if="easySearchOpen" class="search-overlay" @click.self="easySearchOpen = false">
        <section class="search-dialog" role="dialog" aria-modal="true" aria-labelledby="easy-search-title">
          <button
            type="button"
            class="search-dialog__close"
            aria-label="Suche schließen"
            @click="easySearchOpen = false"
          >
            ×
          </button>
          <p class="widget-card__eyebrow">Easy Search</p>
          <h2 id="easy-search-title" class="widget-card__title">Skill finden</h2>
          <form class="search-form" @submit.prevent="runEasySearch">
            <label class="search-label" for="easy-query">Suchbegriff</label>
            <div class="search-input-row">
              <input
                id="easy-query"
                v-model="easyQuery"
                class="search-input"
                type="search"
                placeholder="..."
                autofocus
              />
              <button class="widget-button widget-button--primary" type="submit">Suchen</button>
            </div>
          </form>
          <p v-if="skillTree.length === 0" class="search-status" role="status">
            Es sind noch keine Skills zum Durchsuchen hinterlegt.
          </p>
          <p v-else-if="!easyQuery.trim()" class="search-status" role="status">
            Gib einen Suchbegriff ein, um passende Skills zu sehen.
          </p>
          <p v-else-if="easySearchResults.categories.length === 0" class="search-status" role="status">
            Keine passenden Skills gefunden.
          </p>
          <div v-else class="skill-tree easy-search-results" aria-live="polite">
            <p class="search-status">{{ easySearchSkillCount }} passende Skills</p>
            <section
              v-for="category in easySearchResults.categories"
              :key="category.id"
              class="skill-tree__branch"
            >
              <h3 class="skill-tree__category">{{ category.name }}</h3>
              <ul class="skill-tree__list">
                <li
                  v-for="skill in category.skills"
                  :key="skill.id"
                >
                  <div class="skill-tree__node skill-tree__node--matched">
                    <span class="skill-tree__name">{{ skill.name }}</span>
                    <span class="skill-tree__description">
                      {{ skill.description || 'Keine Beschreibung hinterlegt.' }}
                    </span>
                  </div>
                </li>
              </ul>
            </section>
          </div>
        </section>
      </div>
    </main>

    <AppNavigation />
  </div>
</template>