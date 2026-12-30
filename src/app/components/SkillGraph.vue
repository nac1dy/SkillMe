<script setup>
import SkillNode from './SkillNode.vue'

const props = defineProps({
  matchedSkillIds: {
    type: Array,
    default: () => [],
  },
  searchActive: {
    type: Boolean,
    default: false,
  },
  selectedSkillId: {
    type: [String, Number],
    default: null,
  },
})

const skills = useSkills()
const matchedSkillIdSet = computed(() => new Set(props.matchedSkillIds))
const connections = computed(() =>
  skills.value
    .filter(skill => skill.id !== 0)
    .map(skill => ({ from: 0, to: skill.id }))
)
const selectedSkill = ref(null)

watch(() => props.selectedSkillId, (id) => {
  selectedSkill.value = id === null
    ? null
    : skills.value.find(skill => String(skill.id) === String(id)) ?? null
}, { immediate: true })

/**
 * Setzt den angeklickten Skill als aktuell ausgewählten Knoten.
 * @param {import('../composables/useSkills').Skill} skill Ausgewählter Skill
 * @returns {void} Kein Rückgabewert
 */
function selectSkill(skill) {
  selectedSkill.value = skill
}

/**
 * Öffnet das Formular mit der Kennung des ausgewählten Skills, damit es den
 * vorhandenen Knoten bearbeitet, statt beim Speichern einen zweiten anzulegen.
 * @returns {Promise<void>} Abgeschlossene Navigation zum Bearbeitungsformular
 */
async function editSelectedSkill() {
  if (!selectedSkill.value || selectedSkill.value.id === 0) return

  await navigateTo(`/addSkill?id=${selectedSkill.value.id}`)
}

/**
 * Entfernt den ausgewählten Skill aus dem Graphen und dem lokalen Speicher.
 * Der Wurzel-Skill bleibt erhalten, da alle Verbindungen an ihm hängen.
 * @returns {void} Kein Rückgabewert
 */
function deleteSelectedSkill() {
  if (!selectedSkill.value || selectedSkill.value.id === 0) return

  skills.value = skills.value.filter(skill => skill.id !== selectedSkill.value.id)
  selectedSkill.value = null
}

/**
 * Sucht einen Skill anhand seiner numerischen Kennung.
 * @param {number} id Kennung des gesuchten Skills
 * @returns {import('../composables/useSkills').Skill | undefined} Gefundener Skill oder undefined
 */
function getSkill(id) {
  return skills.value.find(skill => skill.id === id)
}

const graphElement = ref(null)
const graphSize = ref({ width: 520, height: 420 })
const graphOffset = ref({ x: 0, y: 0 })
const graphScale = ref(1)
const activePointerId = ref(null)
const previousPointerPosition = ref({ x: 0, y: 0 })
const minimumGraphScale = 0.5
const maximumGraphScale = 2.5

onMounted(() => {
  /**
   * Aktualisiert die gemessene Größe des Skill-Graphen.
   * @returns {void} Kein Rückgabewert
   */
  const updateSize = () => {
    if (!graphElement.value) return

    const container = graphElement.value.parentElement
    if (!container) return

    graphSize.value = {
      width: Math.min(container.clientWidth, 550),
      height: Math.min(container.clientHeight, 620),
    }
  }

  updateSize()

  const resizeObserver = new ResizeObserver(updateSize)
  resizeObserver.observe(graphElement.value)

  onBeforeUnmount(() => resizeObserver.disconnect())
})

/**
 * Berechnet die Pixelposition eines Skills innerhalb des Graphen.
 * @param {import('../composables/useSkills').Skill} skill Skill mit Prozentkoordinaten
 * @returns {{ x: number; y: number }} Position in Pixeln
 */
function getSkillPosition(skill) {
  return {
    x: skill.x / 100 * graphSize.value.width,
    y: skill.y / 100 * graphSize.value.height
  }
}

function startPan(event) {
  if (event.button !== 2 || event.target.closest('.skill-details')) return

  event.preventDefault()
  activePointerId.value = event.pointerId
  previousPointerPosition.value = { x: event.clientX, y: event.clientY }
  // So bleibt das Ziehen aktiv, auch wenn der Zeiger den Graphen verlässt.
  graphElement.value.setPointerCapture(event.pointerId)
}

function movePan(event) {
  if (event.pointerId !== activePointerId.value) return

  graphOffset.value = {
    x: graphOffset.value.x + event.clientX - previousPointerPosition.value.x,
    y: graphOffset.value.y + event.clientY - previousPointerPosition.value.y,
  }
  previousPointerPosition.value = { x: event.clientX, y: event.clientY }
}

function stopPan(event) {
  if (event.pointerId === activePointerId.value) activePointerId.value = null
}

function zoomGraph(event) {
  if (event.target.closest('.skill-details')) return

  const rect = graphElement.value.getBoundingClientRect()
  const cursorOffset = {
    x: event.clientX - rect.left - rect.width / 2,
    y: event.clientY - rect.top - rect.height / 2,
  }
  const nextScale = Math.min(
    maximumGraphScale,
    Math.max(minimumGraphScale, graphScale.value * Math.exp(-event.deltaY * 0.001)),
  )
  const scaleRatio = nextScale / graphScale.value

  // Der Offset gleicht die Skalierung aus, damit der Punkt unter dem Zeiger stehen bleibt.
  graphOffset.value = {
    x: cursorOffset.x - (cursorOffset.x - graphOffset.value.x) * scaleRatio,
    y: cursorOffset.y - (cursorOffset.y - graphOffset.value.y) * scaleRatio,
  }
  graphScale.value = nextScale
}

/**
 * Berechnet den Punkt, an dem die Verbindungslinie eine Skill-Sechseckkante erreicht.
 * @param {import('../composables/useSkills').Skill} from Skill, von dem die Linie ausgeht
 * @param {import('../composables/useSkills').Skill} to Skill, auf den die Linie zuläuft
 * @returns {{ x: number; y: number }} Schnittpunkt an der Sechseckkante
 */
function getHexagonEdgePoint(from, to) {
  const origin = getSkillPosition(from)
  const target = getSkillPosition(to)
  const vertices = [
    { x: 0, y: -45 },
    { x: 40, y: -22.5 },
    { x: 40, y: 22.5 },
    { x: 0, y: 45 },
    { x: -40, y: 22.5 },
    { x: -40, y: -22.5 }
  ]

  const direction = {
    x: target.x - origin.x,
    y: target.y - origin.y
  }
  let nearestIntersection = Infinity
  let edgePoint = target

  for (let index = 0; index < vertices.length; index++) {
    const edgeStart = vertices[index]
    const edgeEnd = vertices[(index + 1) % vertices.length]
    const edgeVector = {
      x: edgeEnd.x - edgeStart.x,
      y: edgeEnd.y - edgeStart.y
    }
    /**
     * Berechnet das zweidimensionale Kreuzprodukt zweier Vektoren.
     * @param {{ x: number; y: number }} a Erster Vektor
     * @param {{ x: number; y: number }} b Zweiter Vektor
     * @returns {number} Skalarwert des Kreuzprodukts
     */
    const cross = (a, b) => a.x * b.y - a.y * b.x
    const denominator = cross(direction, edgeVector)

    if (Math.abs(denominator) < 0.0001) continue

    const edgeToOrigin = edgeStart
    const rayDistance = cross(edgeToOrigin, edgeVector) / denominator
    const edgeDistance = cross(edgeToOrigin, direction) / denominator

    if (
      rayDistance >= 0 &&
      rayDistance < nearestIntersection &&
      edgeDistance >= 0 &&
      edgeDistance <= 1
    ) {
      nearestIntersection = rayDistance
      edgePoint = {
        x: origin.x + direction.x * rayDistance,
        y: origin.y + direction.y * rayDistance
      }
    }
  }

  return edgePoint
}

/**
 * Berechnet beide Endpunkte einer Verbindung zwischen zwei Skills.
 * @param {{ from: number; to: number }} connection Verbindung mit Start- und Zielkennung
 * @returns {{ start: { x: number; y: number }; end: { x: number; y: number } }} Pixelkoordinaten beider Endpunkte
 */
function getConnectionPoints(connection) {
  const from = getSkill(connection.from)
  const to = getSkill(connection.to)

  return {
    start: getHexagonEdgePoint(from, to),
    end: getHexagonEdgePoint(to, from)
  }
}
</script>

<template>
  <div
    ref="graphElement"
    class="skill-graph"
    :class="{ 'is-panning': activePointerId !== null }"
    @contextmenu.prevent
    @pointerdown="startPan"
    @pointermove="movePan"
    @pointerup="stopPan"
    @pointercancel="stopPan"
    @wheel.stop.prevent="zoomGraph"
  >

    <div
      class="graph-scene"
      :style="{ width: `${graphSize.width}px`, height: `${graphSize.height}px` }"
    >
      <div
        class="graph-world"
        :style="{
          transform: `translate(${graphOffset.x}px, ${graphOffset.y}px) scale(${graphScale})`,
        }"
      >
        <!-- Verbindungslinien -->
        <svg
          class="connections"
          :viewBox="`0 0 ${graphSize.width} ${graphSize.height}`"
        >
          <line
            v-for="connection in connections"
            :key="`${connection.from}-${connection.to}`"
            :x1="getConnectionPoints(connection).start.x"
            :y1="getConnectionPoints(connection).start.y"
            :x2="getConnectionPoints(connection).end.x"
            :y2="getConnectionPoints(connection).end.y"
            stroke-width="2"
          />
        </svg>

        <!-- Skills -->
        <div
          v-for="skill in skills"
          :key="skill.id"
          class="node-position"
          :style="{
            left: skill.x + '%',
            top: skill.y + '%'
          }"
        >
          <SkillNode
            :name="skill.name"
            :border-color="skill.borderColor"
            :is-matched="(props.searchActive && matchedSkillIdSet.has(String(skill.id))) || String(props.selectedSkillId) === String(skill.id)"
            @click="selectSkill(skill)"
          />
        </div>
      </div>
    </div>

    <section v-if="selectedSkill" class="skill-details" aria-live="polite">
      <button
        type="button"
        class="skill-details__close"
        aria-label="Beschreibung schließen"
        @click="selectedSkill = null"
      >
        ×
      </button>
      <h2>{{ selectedSkill.name }}</h2>
      <p>{{ selectedSkill.description || 'Keine Beschreibung hinterlegt.' }}</p>
      <div class="skill-details__actions">
        <button
          v-if="selectedSkill.id !== 0"
          type="button"
          class="skill-details__button"
          @click="editSelectedSkill"
        >
          Bearbeiten
        </button>
        <button
          v-if="selectedSkill.id !== 0"
          type="button"
          class="skill-details__button skill-details__button--delete"
          @click="deleteSelectedSkill"
        >
          Löschen
        </button>
      </div>
    </section>

  </div>
</template>

<style scoped>
.skill-graph {
  position: absolute;
  inset: clamp(120px, 22%, 180px) 16px 16px;
  overflow: clip;
  cursor: grab;
  touch-action: none;
}

.skill-graph.is-panning,
.skill-graph.is-panning * {
  cursor: grabbing;
  user-select: none;
}

.graph-scene {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
}

.graph-world {
  position: absolute;
  inset: 0;
  transform-origin: center;
}

.connections {
  position: absolute;
  width: 100%;
  height: 100%;
  inset: 0;
  pointer-events: none;
}

.connections line {
  stroke: var(--color-connection);
}

.node-position {
  position: absolute;
  transform: translate(-50%, -50%);
}

.skill-details {
  position: absolute;
  z-index: 1;
  top: 16px;
  left: 50%;
  width: min(360px, calc(100% - 32px));
  padding: 16px;
  transform: translateX(-50%);
  border: 1px solid var(--color-border);
  border-radius: 0;
  background-color: var(--color-background);
  box-shadow: 0 12px 28px rgb(0 0 0 / 30%);
}

.skill-details h2 {
  margin: 0 32px 6px 0;
  font-size: 1rem;
}

.skill-details p {
  margin: 0;
  color: var(--color-text-muted);
  white-space: pre-wrap;
  overflow-wrap: anywhere;
}

.skill-details__close {
  position: absolute;
  top: 8px;
  right: 8px;
  width: 28px;
  height: 28px;
  border: none;
  border-radius: 0;
  background: transparent;
  color: var(--color-text);
  font-size: 1.25rem;
  line-height: 1;
}

.skill-details__close:hover {
  background-color: var(--color-surface);
}

.skill-details__actions {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}

.skill-details__button {
  min-height: 40px;
  padding: 8px 12px;
  border: 1px solid var(--color-border);
  border-radius: 0;
  background-color: var(--color-surface);
  color: var(--color-text);
}

.skill-details__button:hover {
  border-color: var(--color-secondary);
}

.skill-details__button--delete {
  color: #f87171;
}

.skill-details__button:focus-visible {
  outline: 3px solid var(--color-secondary);
  outline-offset: 3px;
}
</style>