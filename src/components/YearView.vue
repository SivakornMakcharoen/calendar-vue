<script setup>
import { computed } from 'vue'
import { THAI_MONTHS } from '../data/constants'
import { buildMonthGrid, fmt } from '../utils/date'
import Icon from './Icon.vue'

const props = defineProps({
  year: { type: Number, required: true }, // ค.ศ. (Gregorian), used for date math
  yearLabel: { type: [String, Number], required: true }, // พ.ศ. shown as heading
})

const emit = defineEmits(['select-month', 'prev-year', 'next-year'])

const todayStr = fmt(new Date())
const todayReal = new Date()

const months = computed(() =>
  Array.from({ length: 12 }, (_, mIndex) => ({
    index: mIndex,
    label: THAI_MONTHS[mIndex],
    isCurrent: props.year === todayReal.getFullYear() && mIndex === todayReal.getMonth(),
    cells: buildMonthGrid(props.year, mIndex),
  }))
)
</script>

<template>
  <div class="year-view">
    <div class="year-nav">
      <button class="year-nav-btn" title="ปีก่อนหน้า" @click="emit('prev-year')">
        <Icon name="chevronLeft" :size="20" />
      </button>
      <div class="year-heading">{{ yearLabel }}</div>
      <button class="year-nav-btn" title="ปีถัดไป" @click="emit('next-year')">
        <Icon name="chevronRight" :size="20" />
      </button>
    </div>
    <div class="mini-months-grid">
      <div
        v-for="mo in months"
        :key="mo.index"
        class="mini-month"
        :class="{ current: mo.isCurrent }"
        @click="emit('select-month', mo.index)"
      >
        <div class="mini-month-title">{{ mo.label }}</div>
        <div class="mini-days">
          <span
            v-for="cell in mo.cells"
            :key="cell.dateStr + (cell.otherMonth ? '-o' : '')"
            class="mini-day"
            :class="{ other: cell.otherMonth, today: !cell.otherMonth && cell.dateStr === todayStr }"
          >{{ cell.otherMonth ? '' : cell.day }}</span>
        </div>
      </div>
    </div>
  </div>
</template>
