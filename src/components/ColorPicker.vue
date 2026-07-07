<script setup>
import { EVENT_COLORS } from '../data/constants'

defineProps({
  modelValue: { type: String, required: true },
})

defineEmits(['update:modelValue'])
</script>

<template>
  <div class="color-picker">
    <button
      v-for="c in EVENT_COLORS"
      :key="c.id"
      type="button"
      class="color-swatch"
      :class="{ selected: c.hex === modelValue }"
      :style="{ background: c.hex }"
      @click="$emit('update:modelValue', c.hex)"
    />
  </div>
</template>
