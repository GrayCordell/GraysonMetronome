<script setup lang="ts">
import { computed } from 'vue'
import { NSelect, NText } from 'naive-ui'
import type { TimeSignature, TimeSignatureOption } from '~/types/TimeSignature'

const props = withDefaults(defineProps<{
  modelValue: TimeSignature
  options?: TimeSignatureOption[]
  disabled?: boolean
}>(), {
  disabled: false,
  options: () =>
    [
      { label: '2 / 4', value: '2/4', timeSignature: { beatsPerBar: 2, beatUnit: 4 } },
      { label: '3 / 4', value: '3/4', timeSignature: { beatsPerBar: 3, beatUnit: 4 } },
      { label: '4 / 4', value: '4/4', timeSignature: { beatsPerBar: 4, beatUnit: 4 } },
      { label: '5 / 4', value: '5/4', timeSignature: { beatsPerBar: 5, beatUnit: 4 } },
      { label: '6 / 8', value: '6/8', timeSignature: { beatsPerBar: 6, beatUnit: 8 } },
    ] as const satisfies TimeSignatureOption[],
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: TimeSignature): void
}>()

const selected = computed<string>({
  get: () => `${props.modelValue.beatsPerBar}/${props.modelValue.beatUnit}`,
  set: (v: string | null) => {
    if (!v)
      return
    const found = props.options.find(o => o.value === v)
    if (found)
      emit('update:modelValue', { ...found.timeSignature }) // emits copy just in case.
  },
})
</script>

<template>
  <section class="control">
    <div class="control__row">
      <div class="control__label">
        <NText strong>
          Beats per group
        </NText>
        <div class="control__hint">
          Time signature
        </div>
      </div>

      <NSelect
        v-model:value="selected"
        :options="options.map(o => ({ label: o.label, value: o.value }))"
        :clearable="false"
        :disabled="disabled"
        size="large"
        class="control__select"
      />
    </div>
  </section>
</template>

<style scoped lang="postcss">
.control {
  &__row {
    display: flex;
    align-items: center;
    gap: 12px;

    @media (max-width: 520px) {
      flex-direction: column;
      align-items: stretch;
    }
  }

  &__hint {
    font-size: 12px;
    opacity: 0.75;
    margin-top: 2px;
  }

  &__select {
    width: 100%;
    max-width: 200px;
    min-width: 100px;
  }
}
</style>
