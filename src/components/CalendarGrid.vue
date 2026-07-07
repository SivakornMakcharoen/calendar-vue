<script setup>
import { computed } from 'vue'
import { buildMonthGrid, fmt } from '../utils/date'
import { getHoliday } from '../data/holidays'

const props = defineProps({
  year: { type: Number, required: true },
  month: { type: Number, required: true }, // zero-indexed
  selectedDate: { type: String, required: true },
  events: { type: Object, required: true },
})

const emit = defineEmits(['select', 'swipe-prev', 'swipe-next', 'swipe-prev-year', 'swipe-next-year'])

const todayStr = fmt(new Date())

const cells = computed(() => buildMonthGrid(props.year, props.month))

// How many event chips fit before we collapse the rest into a "+N" pill.
const MAX_CHIPS = 3

function chipsFor(cell) {
  if (cell.otherMonth) return { chips: [], overflow: 0 }
  const chips = []
  const holiday = getHoliday(cell.year, cell.month, cell.day)
  if (holiday) {
    chips.push({ key: 'holiday', label: holiday.name, color: '#FFD60A', holiday: true })
  }

  const dayEvents = props.events[cell.dateStr] || []
  const room = Math.max(0, MAX_CHIPS - chips.length)
  dayEvents.slice(0, room).forEach((ev, i) => {
    chips.push({ key: `ev-${i}`, label: ev.title, color: ev.color || '#007AFF', holiday: false })
  })

  const overflow = Math.max(0, dayEvents.length - room)
  return { chips, overflow }
}

// Chip background is a translucent tint of the event color, text is the
// full-strength color — readable on both the dark and light themes.
function chipStyle(color) {
  const hex = color.replace('#', '')
  const r = parseInt(hex.substring(0, 2), 16)
  const g = parseInt(hex.substring(2, 4), 16)
  const b = parseInt(hex.substring(4, 6), 16)
  return {
    background: `rgba(${r}, ${g}, ${b}, 0.28)`,
    color,
  }
}

// Swipe left/right to change months, swipe up/down to change months too,
// and a long/far swipe (or fast scroll) up/down jumps a whole year — like flicking
// hard through the native Calendar app.
const MONTH_DIST = 60
const YEAR_DIST = 280

let touchStartX = 0
let touchStartY = 0
function onTouchStart(e) {
  touchStartX = e.touches[0].clientX
  touchStartY = e.touches[0].clientY
}
function onTouchEnd(e) {
  const dx = e.changedTouches[0].clientX - touchStartX
  const dy = e.changedTouches[0].clientY - touchStartY
  const isMostlyHorizontal = Math.abs(dx) > Math.abs(dy) * 1.5
  const isMostlyVertical = Math.abs(dy) > Math.abs(dx) * 1.5

  if (isMostlyHorizontal && Math.abs(dx) > MONTH_DIST) {
    if (dx < 0) emit('swipe-next')
    else emit('swipe-prev')
    return
  }

  if (isMostlyVertical && Math.abs(dy) > MONTH_DIST) {
    if (Math.abs(dy) > YEAR_DIST) {
      if (dy < 0) emit('swipe-next-year')
      else emit('swipe-prev-year')
    } else {
      if (dy < 0) emit('swipe-next')
      else emit('swipe-prev')
    }
  }
}

// Desktop trackpad/mouse wheel: accumulate vertical scroll distance and trigger
// the same month/year navigation once a threshold is crossed, then cool down
// briefly so one long scroll gesture doesn't fire dozens of times.
let wheelAccum = 0
let wheelCooldown = false
let wheelIdleTimer = null
function onWheel(e) {
  if (wheelCooldown) return
  wheelAccum += e.deltaY

  clearTimeout(wheelIdleTimer)
  wheelIdleTimer = setTimeout(() => { wheelAccum = 0 }, 200)

  if (Math.abs(wheelAccum) > YEAR_DIST) {
    if (wheelAccum > 0) emit('swipe-next-year')
    else emit('swipe-prev-year')
    startWheelCooldown()
  } else if (Math.abs(wheelAccum) > MONTH_DIST) {
    if (wheelAccum > 0) emit('swipe-next')
    else emit('swipe-prev')
    startWheelCooldown()
  }
}
function startWheelCooldown() {
  wheelAccum = 0
  wheelCooldown = true
  setTimeout(() => { wheelCooldown = false }, 450)
}
</script>

<template>
  <div
    class="grid-wrap"
    @touchstart="onTouchStart"
    @touchend="onTouchEnd"
    @wheel="onWheel"
  >
    <div class="grid">
      <div
        v-for="cell in cells"
        :key="cell.dateStr + (cell.otherMonth ? '-o' : '')"
        class="day"
        :class="{
          other: cell.otherMonth,
          sunday: cell.weekday === 0,
          today: !cell.otherMonth && cell.dateStr === todayStr,
          selected: !cell.otherMonth && cell.dateStr === selectedDate,
        }"
        @click="!cell.otherMonth && emit('select', cell.dateStr)"
      >
        <template v-if="!cell.otherMonth">
          <div class="num">{{ cell.day }}</div>
          <div class="chips">
            <div
              v-for="chip in chipsFor(cell).chips"
              :key="chip.key"
              class="chip"
              :style="chipStyle(chip.color)"
            >{{ chip.label }}</div>
            <div v-if="chipsFor(cell).overflow > 0" class="chip chip-more">
              +{{ chipsFor(cell).overflow }}
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>