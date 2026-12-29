<script setup lang="ts">
import { computed, ref } from 'vue'
import { useSkillSearch, type SearchMode } from '../composables/useSkillSearch'

const { searchSkills } = useSkillSearch()
const query = ref('')
const mode = ref<SearchMode>('contains')
const hasSearched = ref(false)
const results = computed(() => searchSkills(query.value, mode.value))

/**
 * Markiert die Suchseite als abgesendet, damit Ergebnisse angezeigt werden.
 * @returns {void} Kein Rückgabewert
 */
function runSearch() {
  hasSearched.value = true
}
</script>

<template>
  <div class="homepage">
    <main class="main-content search-page">
      <header class="search-page__heading">
        <p class="widget-card__eyebrow">Skill-Baum</p>
        <h1 class="widget-card__title">Skills suchen</h1>
        <p class="widget-card__description">Suche nach Skills und Beschreibungen.</p>
      </header>

      <form class="search-form" role="search" @submit.prevent="runSearch">
        <label class="search-label" for="skill-query">Suchbegriff</label>
        <div class="search-input-row">
          <input
            id="skill-query"
            v-model="query"
            class="search-input"
            type="search"
            placeholder="Skill oder Beschreibung"
          />
          <button class="widget-button widget-button--primary" type="submit">Suchen</button>
        </div>
        <label class="search-label" for="search-mode">Suchart</label>
        <select id="search-mode" v-model="mode" class="search-select">
          <option value="contains">Begriff enthalten</option>
          <option value="exact">Direkter Vergleich</option>
          <option value="regex">Regulärer Ausdruck (Regex)</option>
        </select>
      </form>

      <section v-if="hasSearched" class="search-results" aria-live="polite">
        <h2 class="search-results__title">Suchergebnisse</h2>
        <p v-if="!query.trim()" class="search-status" role="status">
          Gib einen Suchbegriff ein.
        </p>
        <p v-else-if="results.error" class="search-status" role="alert">
          {{ results.error }}
        </p>
        <p v-else-if="results.categories.length === 0" class="search-status" role="status">
          Keine passenden Skills gefunden.
        </p>
        <div v-else class="skill-tree">
          <section
            v-for="category in results.categories"
            :key="category.id"
            class="skill-tree__branch"
          >
            <h3 class="skill-tree__category">{{ category.name }}</h3>
            <ul class="skill-tree__list">
              <li
                v-for="skill in category.skills"
                :key="skill.id"
                class="skill-tree__node skill-tree__node--matched"
              >
                <span class="skill-tree__name">{{ skill.name }}</span>
                <span class="skill-tree__description">{{ skill.description }}</span>
              </li>
            </ul>
          </section>
        </div>
      </section>
    </main>

    <AppNavigation />
  </div>
</template>
