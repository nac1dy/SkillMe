<script setup>
defineProps({
  name: String,
  borderColor: {
    type: String,
    default: '#6366f1'
  },
  isMatched: {
    type: Boolean,
    default: false
  },
})
</script>

<template>
  <button
    class="skill-node"
    :class="{ 'skill-node--matched': isMatched }"
    :style="{ '--skill-border-color': borderColor }"
  >
    <span class="skill-node__content">{{ name }}</span>
  </button>
</template>

<style scoped>
.skill-node {
  position: relative;
  display: grid;
  place-items: center;
  width: 80px;
  height: 90px;

  background-color: var(--skill-border-color);
  color: white;
  border: none;

  clip-path: polygon(
    50% 0%,
    100% 25%,
    100% 75%,
    50% 100%,
    0% 75%,
    0% 25%
  );

  cursor: pointer;
}

.skill-node__content {
  position: absolute;
  inset: 2px;
  display: grid;
  place-items: center;
  clip-path: polygon(
    50% 0%,
    100% 25%,
    100% 75%,
    50% 100%,
    0% 75%,
    0% 25%
  );
  background-color: #0f172a;
}

.skill-node--matched {
  filter: drop-shadow(0 0 8px var(--color-secondary));
}
</style>