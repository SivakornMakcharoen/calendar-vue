<script setup>
import { ref, computed } from 'vue'
import CalendarHeader from './components/CalendarHeader.vue'
import WeekdaysRow from './components/WeekdaysRow.vue'
import CalendarGrid from './components/CalendarGrid.vue'
import DaySheet from './components/DaySheet.vue'
import EventSheet from './components/EventSheet.vue'
import YearView from './components/YearView.vue'
import ConfirmSheet from './components/ConfirmSheet.vue'
import SyncSheet from './components/SyncSheet.vue'
import { useTheme } from './composables/useTheme'
import { useEvents } from './composables/useEvents'
import { THAI_MONTHS } from './data/constants'
import { fmt } from './utils/date'

const { theme, toggleTheme } = useTheme()
const {
  events, addEvent, deleteEvent, clearAll,
  syncCode, syncStatus, enableSync, disableSync, isSyncConfigured,
} = useEvents()

const today = new Date()
const viewYear = ref(today.getFullYear())
const viewMonth = ref(today.getMonth()) // zero-indexed
const selectedDate = ref(fmt(today))
const viewMode = ref('month') // 'month' | 'year'
const showDaySheet = ref(false)
const showAddSheet = ref(false)
const showResetConfirm = ref(false)
const showSyncSheet = ref(false)

const monthLabel = computed(() => THAI_MONTHS[viewMonth.value])
const yearLabel = computed(() => viewYear.value + 543)

const sheetDateLabel = computed(() => {
  const [, m, d] = selectedDate.value.split('-').map(Number)
  return `${d} ${THAI_MONTHS[m - 1]}`
})

function goPrevMonth() {
  viewMonth.value -= 1
  if (viewMonth.value < 0) { viewMonth.value = 11; viewYear.value -= 1 }
}
function goNextMonth() {
  viewMonth.value += 1
  if (viewMonth.value > 11) { viewMonth.value = 0; viewYear.value += 1 }
}
function goPrevYear() {
  viewYear.value -= 1
}
function goNextYear() {
  viewYear.value += 1
}
function goToday() {
  viewYear.value = today.getFullYear()
  viewMonth.value = today.getMonth()
  viewMode.value = 'month'
}
function handleReset() {
  showResetConfirm.value = true
}
function confirmReset() {
  clearAll()
  showResetConfirm.value = false
}
function cancelReset() {
  showResetConfirm.value = false
}
function toggleYearView() {
  viewMode.value = viewMode.value === 'year' ? 'month' : 'year'
}
function handleSelectMonth(monthIndex) {
  viewMonth.value = monthIndex
  viewMode.value = 'month'
}
function handleSelectDay(dateStr) {
  selectedDate.value = dateStr
  showDaySheet.value = true
}
function openAddSheet() {
  showDaySheet.value = false
  showAddSheet.value = true
}
function closeAddSheet() {
  showAddSheet.value = false
  showDaySheet.value = true
}
function handleSaveEvent(event) {
  addEvent(selectedDate.value, event)
  closeAddSheet()
}
function handleDeleteEvent(index) {
  deleteEvent(selectedDate.value, index)
}
function openSyncSheet() {
  showSyncSheet.value = true
}
function handleEnableSync(code) {
  enableSync(code)
}
function handleDisableSync() {
  disableSync()
}
</script>

<template>
  <div class="app-shell">
    <CalendarHeader
      :year-label="yearLabel"
      :theme="theme"
      :sync-status="syncStatus"
      @toggle-theme="toggleTheme"
      @reset="handleReset"
      @toggle-year="toggleYearView"
      @add="openAddSheet"
      @open-sync="openSyncSheet"
    />

    <template v-if="viewMode === 'month'">
      <div class="month-heading">{{ monthLabel }}</div>
      <WeekdaysRow />
      <CalendarGrid
        :year="viewYear"
        :month="viewMonth"
        :selected-date="selectedDate"
        :events="events"
        @select="handleSelectDay"
        @swipe-prev="goPrevMonth"
        @swipe-next="goNextMonth"
        @swipe-prev-year="goPrevYear"
        @swipe-next-year="goNextYear"
      />
      <button class="today-fab" @click="goToday">วันนี้</button>
    </template>

    <YearView
      v-else
      :year="viewYear"
      :year-label="yearLabel"
      @select-month="handleSelectMonth"
    />

    <DaySheet
      :show="showDaySheet"
      :selected-date="selectedDate"
      :events="events"
      @delete-event="handleDeleteEvent"
      @add="openAddSheet"
      @close="showDaySheet = false"
    />

    <EventSheet
      :show="showAddSheet"
      :date-label="sheetDateLabel"
      @save="handleSaveEvent"
      @cancel="closeAddSheet"
    />

    <ConfirmSheet
      :show="showResetConfirm"
      message="ต้องการลบกิจกรรมทั้งหมดที่เคยบันทึกไว้ใช่หรือไม่? การกระทำนี้ไม่สามารถย้อนกลับได้"
      confirm-label="ลบกิจกรรมทั้งหมด"
      @confirm="confirmReset"
      @cancel="cancelReset"
    />

    <SyncSheet
      :show="showSyncSheet"
      :sync-code="syncCode"
      :sync-status="syncStatus"
      :is-sync-configured="isSyncConfigured"
      @enable="handleEnableSync"
      @disable="handleDisableSync"
      @close="showSyncSheet = false"
    />
  </div>
</template>