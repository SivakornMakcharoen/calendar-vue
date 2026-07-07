<script setup>
import { computed, ref } from 'vue'
import { THAI_MONTHS, THAI_WEEKDAYS_FULL } from '../data/constants'
import { getHoliday } from '../data/holidays'
import ConfirmSheet from './ConfirmSheet.vue'

const props = defineProps({
  show: { type: Boolean, required: true },
  selectedDate: { type: String, required: true }, // 'YYYY-MM-DD'
  events: { type: Object, required: true },
})

const emit = defineEmits(['delete-event', 'add', 'close'])

const parts = computed(() => props.selectedDate.split('-').map(Number)) // [y, m(1-12), d]
const y = computed(() => parts.value[0])
const m = computed(() => parts.value[1] - 1) // zero-indexed
const d = computed(() => parts.value[2])
const weekday = computed(() => new Date(y.value, m.value, d.value).getDay())
const holiday = computed(() => getHoliday(y.value, m.value, d.value))
const dayEvents = computed(() => props.events[props.selectedDate] || [])

// Track which specific event (by index) is pending deletion so only that
// one gets removed, and always confirm via a custom sheet instead of alert().
const pendingDeleteIndex = ref(null)
const pendingDeleteTitle = computed(() => {
  if (pendingDeleteIndex.value === null) return ''
  return dayEvents.value[pendingDeleteIndex.value]?.title || ''
})

function requestDelete(index) {
  pendingDeleteIndex.value = index
}
function confirmDelete() {
  emit('delete-event', pendingDeleteIndex.value)
  pendingDeleteIndex.value = null
}
function cancelDelete() {
  pendingDeleteIndex.value = null
}

// Show, per event: all-day, a start–end range, a single start time (older
// events / no end time set), or nothing if no timing info was ever saved.
function eventTimeLabel(e) {
  if (e.allDay) return 'ทั้งวัน'
  if (e.startTime && e.endTime) return `${e.startTime} - ${e.endTime} น.`
  if (e.startTime) return `${e.startTime} น.`
  if (e.time) return `${e.time} น.` // backward-compat with events saved before this feature
  return 'ทั้งวัน'
}
</script>

<template>
  <div class="overlay" v-if="show" @click.self="emit('close')">
    <div class="sheet day-sheet">
      <div class="detail-date">
        วัน{{ THAI_WEEKDAYS_FULL[weekday] }}ที่ {{ d }} {{ THAI_MONTHS[m] }} {{ y + 543 }}
      </div>

      <div class="day-sheet-body">
        <template v-if="holiday">
          <div class="section-label">วันสำคัญ</div>
          <div class="holiday-card">
            <div class="ico">{{ holiday.ico }}</div>
            <div>
              <div class="name">{{ holiday.name }}</div>
              <div class="type">{{ holiday.type }}</div>
            </div>
          </div>
        </template>

        <div class="section-label">กิจกรรม</div>
        <div v-if="dayEvents.length === 0" class="empty-hint">
          ยังไม่มีกิจกรรม แตะปุ่มด้านล่างเพื่อเพิ่ม
        </div>
        <div v-for="(e, i) in dayEvents" :key="i" class="event-card">
          <div class="event-bar" :style="{ background: e.color || '#007AFF' }" />
          <div class="event-info">
            <div class="event-title">{{ e.title }}</div>
            <div class="event-time">{{ eventTimeLabel(e) }}</div>
          </div>
          <button class="event-del" @click="requestDelete(i)">✕</button>
        </div>
      </div>

      <button class="day-sheet-add" @click="emit('add')">+ เพิ่มกิจกรรม</button>
    </div>

    <ConfirmSheet
      :show="pendingDeleteIndex !== null"
      :message="`คุณแน่ใจหรือไม่ว่าคุณต้องการลบ '${pendingDeleteTitle}'`"
      confirm-label="ลบกิจกรรม"
      @confirm="confirmDelete"
      @cancel="cancelDelete"
    />
  </div>
</template>
