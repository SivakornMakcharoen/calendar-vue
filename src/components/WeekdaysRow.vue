<script setup>
import { THAI_WEEKDAYS_SHORT } from '../data/constants'
</script>

<template>
  <div class="weekdays">
    <span
      v-for="(label, i) in THAI_WEEKDAYS_SHORT"
      :key="label"
      :class="{ sun: i === 0 }"
    >{{ label }}</span>
  </div>
</template>
