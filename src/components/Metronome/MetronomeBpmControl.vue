<script setup lang="ts">
import { computed } from 'vue'
import { NInputNumber, NSlider, NText } from 'naive-ui'
import { clamp } from '~/utils/graysonsMscUtils'
import { useDebounceFn } from '@vueuse/core'

const props = withDefaults(defineProps<{
  bpm: number
  min?: number
  max?: number
  step?: number
  isDisabled?: boolean
  debounceMs?: number
}>(), {
  min: 30,
  max: 240,
  step: 1,
  isDisabled: false,
  debounceMs: 200,
})

const emit = defineEmits<{
  (e: 'update:bpm', value: number): void
}>()

const emitDebounced = useDebounceFn((v: number) => {
  emit('update:bpm', v)
}, () => props.debounceMs)

const bpmModel = computed({
  get: () => clamp(props.bpm, props.min, props.max),
  set: (v: number | null) => {
    if (v === null || Number.isNaN(v))
      return
    const clamped = clamp(v, props.min, props.max)
    emitDebounced(clamped)
  },
})
</script>

<template>
  <section class="control">
    <header class="control__header">
      <div class="control__label">
        <NText strong>
          Speed (BPM)
        </NText>
      </div>

      <div class="control__value">
        <NInputNumber
          v-model:value="bpmModel"
          :min="min"
          :max="max"
          :step="step"
          :disabled="isDisabled"
          size="large"
        />
      </div>
    </header>

    <div class="control__slider">
      <NSlider
        v-model:value="bpmModel"
        :min="min"
        :max="max"
        :step="step"
        :disabled="isDisabled"
      />
      <div class="control__range">
        <span>{{ min }}</span>
        <span>{{ max }}</span>
      </div>
    </div>
  </section>
</template>

<style scoped lang="postcss">
.control {
  display: grid;
  gap: 12px;

  &__header {
    display: grid;
    grid-template-columns: 1fr auto;
    align-items: center;
    gap: 12px;
  }

  &__label {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  /* Style override for Naive UI input number component */
  /*noinspection CssUnusedSymbol*/
  &__value :deep(.n-input-number) {
    width: 120px;
  }

  &__slider {
    display: grid;
    gap: 8px;
  }

  &__range {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    opacity: 0.75;
  }
}
</style>
