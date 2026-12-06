<template>
  <div class="homepage">

    <!-- Hauptbereich -->
    <main class="main-content">

      <SkillGraph />

      <!-- Suchbutton -->
      <button class="search-button">
        🔍
      </button>

      <!-- Skill hinzufügen -->
      <NuxtLink to="/addSkill" class="add-button" aria-label="Add skill">
        +
      </NuxtLink>

    </main>

    <!-- Navigationsleiste -->
    <nav class="navigation">

      <NuxtLink to="/">
        Home
      </NuxtLink>

      <NuxtLink to="/settings">
        ⚙️
      </NuxtLink>

    </nav>

  </div>
</template>