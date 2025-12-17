<script setup lang="ts">
import { computed } from 'vue'

const props = withDefaults(defineProps<{
  beatsPerBar: number
  currentBeatIndex: number // 0..beatsPerBar-1
  hasAccentFirstBeat?: boolean
  isDisabled?: boolean
}>(), {
  hasAccentFirstBeat: true,
  isDisabled: false,
})

const beatsPerBarCapped = computed(() => Math.max(1, Math.min(16, props.beatsPerBar))) // safe UI cap

const beats = computed(() => Array.from({ length: beatsPerBarCapped.value }, (_, i) => i))

const activeIndex = computed(() => {
  // Keep the active dot valid even if beatsPerBar is larger than the UI cap,
  // or if a negative or odd valu sneaks in.
  const len = beatsPerBarCapped.value
  const i = Math.floor(props.currentBeatIndex || 0)
  return ((i % len) + len) % len
})
</script>

<template>
  <ul class="beats" aria-label="Beat indicator">
    <li
      v-for="i in beats"
      :key="i"
      class="beats__dot"
      :class="{
        'is-active': !isDisabled && i === activeIndex,
        'is-accent': hasAccentFirstBeat && i === 0,
        'is-disabled': isDisabled,
      }"
      :aria-label="`Beat ${i + 1}${hasAccentFirstBeat && i === 0 ? ', accented' : ''}${!isDisabled && i === activeIndex ? ', current' : ''}`"
    />
  </ul>
</template>

<style scoped lang="postcss">
$accentDot-bg: rgba(242, 201, 76, 0.75);
$accentDot-active-bg: rgba(242, 201, 76, 0.95);
$active-bg: rgba(76, 126, 243, 0.85);
$dot-bg: rgba(0, 0, 0, 0.14);
$dot-disabled-opacity: 0.45;

.beats {
  display: flex;
  gap: 8px;
  justify-content: center;
  align-items: center;
  padding: 8px 0;
}

.beats__dot {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  background: $dot-bg;
  transition:
    transform 140ms ease,
    opacity 140ms ease,
    background-color 140ms ease;
  opacity: 0.85;
  list-style: none;

  &.is-accent {
    background: $accentDot-bg;
  }

  &.is-active {
    transform: scale(1.15);
    background: $active-bg;
    opacity: 1;
  }

  /* Accent + active state. (the first beat when metronome is running) */
  &.is-accent.is-active {
    background: $accentDot-active-bg;
  }

  /* Disabled state. (when metronome is stopped) */
  &.is-disabled {
    opacity: $dot-disabled-opacity;
  }
}
</style>
