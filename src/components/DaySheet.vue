<script setup>
import { computed, ref, watch, nextTick } from 'vue'
import { THAI_MONTHS, THAI_WEEKDAYS_SHORT, THAI_WEEKDAYS_FULL } from '../data/constants'
import { getHoliday } from '../data/holidays'
import { fmt } from '../utils/date'
import Icon from './Icon.vue'

const props = defineProps({
  show: { type: Boolean, required: true },
  selectedDate: { type: String, required: true }, // 'YYYY-MM-DD'
  events: { type: Object, required: true }, // only ever holds events the user added
})

const emit = defineEmits(['add', 'edit-event', 'close', 'change-date'])

const HOUR_H = 60 // px per hour — also means 1 minute == 1px, simplifying math below

const parts = computed(() => props.selectedDate.split('-').map(Number)) // [y, m(1-12), d]
const y = computed(() => parts.value[0])
const m = computed(() => parts.value[1] - 1) // zero-indexed
const d = computed(() => parts.value[2])
const weekday = computed(() => new Date(y.value, m.value, d.value).getDay())
const holiday = computed(() => getHoliday(y.value, m.value, d.value))

const todayStr = fmt(new Date())

// The Sun–Sat week strip surrounding the selected date, like the native
// Calendar app's day-view date picker row.
const weekDates = computed(() => {
  const base = new Date(y.value, m.value, d.value)
  const wd = base.getDay()
  return Array.from({ length: 7 }, (_, i) => {
    const dt = new Date(y.value, m.value, d.value - wd + i)
    return { dateStr: fmt(dt), day: dt.getDate(), weekday: dt.getDay() }
  })
})

// This only ever contains events the user added themselves — holidays are
// looked up separately (above) and are never deletable/editable from here.
const dayEventsWithIndex = computed(() =>
  (props.events[props.selectedDate] || []).map((e, i) => ({ ...e, _idx: i }))
)
const allDayEvents = computed(() => dayEventsWithIndex.value.filter(e => e.allDay))

function toMinutes(t) {
  if (!t) return null
  const [h, mi] = t.split(':').map(Number)
  return h * 60 + mi
}

// Lay out same-day timed events into a grid: overlapping events split into
// side-by-side columns, non-overlapping ones each get the full width.
const positionedEvents = computed(() => {
  const list = dayEventsWithIndex.value
    .filter(e => !e.allDay)
    .map(e => {
      const start = toMinutes(e.startTime || e.time) ?? 0
      let end = toMinutes(e.endTime)
      if (end == null || end <= start) end = start + 60
      return { ...e, start, end }
    })
    .sort((a, b) => a.start - b.start || a.end - b.end)

  const positioned = []
  let cluster = []
  let clusterEnd = -Infinity

  function flush() {
    if (!cluster.length) return
    const colEnds = []
    const withCol = cluster.map(ev => {
      let col = colEnds.findIndex(end => end <= ev.start)
      if (col === -1) { col = colEnds.length; colEnds.push(ev.end) }
      else colEnds[col] = ev.end
      return { ev, col }
    })
    const colCount = colEnds.length
    withCol.forEach(({ ev, col }) => {
      positioned.push({
        ...ev,
        top: ev.start * (HOUR_H / 60),
        height: Math.max((ev.end - ev.start) * (HOUR_H / 60), 30),
        left: (col / colCount) * 100,
        width: (1 / colCount) * 100,
      })
    })
    cluster = []
  }

  for (const ev of list) {
    if (cluster.length && ev.start >= clusterEnd) flush()
    cluster.push(ev)
    clusterEnd = cluster.length ? Math.max(clusterEnd === -Infinity ? ev.end : clusterEnd, ev.end) : ev.end
  }
  flush()
  return positioned
})

function eventTimeLabel(e) {
  if (e.startTime && e.endTime) return `${e.startTime} - ${e.endTime} น.`
  if (e.startTime) return `${e.startTime} น.`
  if (e.time) return `${e.time} น.`
  return ''
}

const gridRef = ref(null)
// Scroll to a sensible starting hour whenever the view opens or the day changes.
async function scrollToRelevantHour() {
  await nextTick()
  if (!gridRef.value) return
  const firstStart = positionedEvents.value.length
    ? Math.min(...positionedEvents.value.map(e => e.top))
    : (props.selectedDate === todayStr ? new Date().getHours() * HOUR_H : 8 * HOUR_H)
  gridRef.value.scrollTop = Math.max(firstStart - HOUR_H * 1.5, 0)
}
watch(() => [props.show, props.selectedDate], ([isShown]) => {
  if (isShown) scrollToRelevantHour()
})
</script>

<template>
  <div class="timeline-overlay" v-if="show">
    <div class="tl-header">
      <button class="tl-icon-btn" @click="emit('close')">
        <Icon name="chevronLeft" :size="20" />
      </button>
      <div class="tl-header-title">
        วัน{{ THAI_WEEKDAYS_FULL[weekday] }}ที่ {{ d }} {{ THAI_MONTHS[m] }} {{ y + 543 }}
      </div>
      <button class="tl-icon-btn add" @click="emit('add')">
        <Icon name="plus" :size="20" />
      </button>
    </div>

    <div class="tl-weekstrip">
      <button
        v-for="wd in weekDates"
        :key="wd.dateStr"
        class="tl-day"
        :class="{ selected: wd.dateStr === selectedDate, today: wd.dateStr === todayStr }"
        @click="emit('change-date', wd.dateStr)"
      >
        <span class="tl-day-label">{{ THAI_WEEKDAYS_SHORT[wd.weekday] }}</span>
        <span class="tl-day-num">{{ wd.day }}</span>
      </button>
    </div>

    <div v-if="holiday" class="tl-holiday">
      <span class="ico">{{ holiday.ico }}</span>
      <span>{{ holiday.name }}</span>
    </div>

    <div v-if="allDayEvents.length" class="tl-allday">
      <button
        v-for="e in allDayEvents"
        :key="e._idx"
        class="tl-allday-chip"
        :style="{ background: e.color || '#007AFF' }"
        @click="emit('edit-event', e._idx)"
      >{{ e.title }}</button>
    </div>

    <div class="tl-grid-wrap" ref="gridRef">
      <div class="tl-grid" :style="{ height: 24 * HOUR_H + 'px' }">
        <div v-for="h in 24" :key="h" class="tl-hour-row" :style="{ height: HOUR_H + 'px' }">
          <span class="tl-hour-label">{{ String(h - 1).padStart(2, '0') }}:00</span>
        </div>

        <div
          v-if="dayEventsWithIndex.length === 0 && !holiday"
          class="tl-empty-hint"
        >ยังไม่มีกิจกรรม แตะ + เพื่อเพิ่ม</div>

        <button
          v-for="pe in positionedEvents"
          :key="pe._idx"
          class="tl-event"
          :style="{
            top: pe.top + 'px', height: pe.height + 'px',
            left: pe.left + '%', width: `calc(${pe.width}% - 6px)`,
            background: pe.color || '#007AFF',
          }"
          @click="emit('edit-event', pe._idx)"
        >
          <div class="tl-event-title">{{ pe.title }}</div>
          <div class="tl-event-time">{{ eventTimeLabel(pe) }}</div>
        </button>
      </div>
    </div>
  </div>
</template>
