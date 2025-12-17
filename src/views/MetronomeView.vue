<script setup lang="ts">
import { computed, onBeforeUnmount, watch } from 'vue'
import { NButton, NCard, NSwitch, NText } from 'naive-ui'
import MetronomeBeatIndicator from '~/components/Metronome/MetronomeBeatIndicator.vue'
import MetronomeTimeSignatureSelect from '~/components/Metronome/MetronomeTimeSignatureSelect.vue'
import MetronomeBpmControl from '~/components/Metronome/MetronomeBpmControl.vue'
import { MetronomeAudio } from '~/services/audio/MetronomeAudio'
import { useMetronomeStore } from '~/store/metronomeStore'

const metronomeStore = useMetronomeStore()

// computed properties for two-way binding using getters and setters
const bpm = computed({
  get: () => metronomeStore.getBpm,
  set: (value: number) => metronomeStore.setBpm(value),
})

const timeSignature = computed({
  get: () => metronomeStore.getTimeSignature,
  set: value => metronomeStore.setTimeSignature(value),
})

const isAccentFirstBeat = computed({
  get: () => metronomeStore.getIsAccentFirstBeat,
  set: (value: boolean) => metronomeStore.setIsAccentFirstBeat(value),
})

// Read-only computed properties using getters
const isRunning = computed(() => metronomeStore.getIsRunning)
const currentBeatIndex = computed(() => metronomeStore.getCurrentBeatIndex)
const volume = computed(() => metronomeStore.getVolume)
const timeSignatureOptions = computed(() => metronomeStore.timeSignatureOptions)

const audio = new MetronomeAudio()

// scheduler beat events into UI.
audio.setOnBeat(({ beatIndex }) => {
  // Beat events are called from the scheduler timer.
  metronomeStore.setCurrentBeatIndex(beatIndex)
})

watch([bpm, timeSignature, isAccentFirstBeat, volume], () => {
  audio.changeParams({
    bpm: metronomeStore.getBpm,
    timeSignature: metronomeStore.getTimeSignature,
    isAccentFirstBeat: metronomeStore.getIsAccentFirstBeat,
    volume: metronomeStore.getVolume,
  })
}, { immediate: true, deep: true }) // Apply initially on first run too.

async function start() {
  try {
    await audio.start({
      bpm: metronomeStore.getBpm,
      timeSignature: metronomeStore.getTimeSignature,
      isAccentFirstBeat: metronomeStore.getIsAccentFirstBeat,
      volume: metronomeStore.getVolume,
    })
    metronomeStore.setIsRunning(true)
  }
  catch (e) {
    metronomeStore.setIsRunning(false)
    console.error('Failed to start audio:', e)
  }
}

function stop() {
  audio.stop()
  metronomeStore.setIsRunning(false)
  metronomeStore.resetBeatIndex()
}

// cleanup
onBeforeUnmount(() => {
  audio.stop()
})
</script>

<template>
  <div class="page">
    <NCard class="panel" size="large">
      <header class="header">
        <div>
          <NText class="title" strong>
            Grayson's Metronome
          </NText>
          <div class="subtitle">
            A rhythm tool
          </div>
        </div>
      </header>

      <div class="tool">
        <!--  The slider and the input number component in MetronomeBpmControl   -->
        <MetronomeBpmControl v-model:bpm="bpm" />

        <!--  The time signature select component  -->
        <MetronomeTimeSignatureSelect v-model="timeSignature" :options="timeSignatureOptions" />

        <!--  Start/Stop button and highlight first beat toggle Section -->
        <section class="startStopAndHighlightToggle">
          <NButton
            type="primary"
            size="large"
            class="startStopAndHighlightToggle__button"
            @click="isRunning ? stop() : start()"
          >
            {{ isRunning ? "Stop" : "Start" }}
          </NButton>

          <div class="startStopAndHighlightToggle__toggle">
            <div class="startStopAndHighlightToggle__toggle-text">
              <NText strong>
                Highlight first beat
              </NText>
              <div class="startStopAndHighlightToggle__hint">
                Makes the “1” easier to follow
              </div>
            </div>

            <NSwitch v-model:value="isAccentFirstBeat" />
          </div>
        </section>

        <!--  The beat indicator component. (The dots)  -->
        <MetronomeBeatIndicator
          :beats-per-bar="timeSignature.beatsPerBar"
          :current-beat-index="currentBeatIndex"
          :has-accent-first-beat="isAccentFirstBeat"
          :is-disabled="!isRunning"
        />
      </div>
    </NCard>
  </div>
</template>

<style scoped lang="postcss">
$page-bg: #f9faf7;
$panel-box-shadow: 0 10px 24px rgba(0, 0, 0, 0.06);
$toggle-bg: rgba(0, 0, 0, 0.03);

.page {
  min-height: 100%;
  width: 100%;
  display: flex;
  justify-content: center;
  align-items: center;
  place-items: center;
  padding: 24px;
  background: $page-bg;
}

.panel {
  width: min(520px, 100%);
  border-radius: 18px;
  box-shadow: $panel-box-shadow;
}

.header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 16px;
}

.title {
  font-size: 22px;
}

.subtitle {
  margin-top: 4px;
  font-size: 13px;
  opacity: 0.75;
}

.tool {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.startStopAndHighlightToggle {
  display: grid;
  gap: 14px;

  &__button {
    width: 100%;
    border-radius: 14px;
  }

  &__toggle {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 12px;
    padding: 12px 14px;
    border-radius: 14px;
    background: $toggle-bg;
  }

  &__hint {
    font-size: 12px;
    opacity: 0.75;
    margin-top: 2px;
  }
}
</style>
