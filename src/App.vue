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
  events, addEvent, updateEvent, deleteEvent, clearAll,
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
// null = the event sheet is in "add" mode; an event object = "edit" mode
const editingEvent = ref(null)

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
function handleChangeDate(dateStr) {
  selectedDate.value = dateStr
}
function openAddSheet() {
  editingEvent.value = null
  showDaySheet.value = false
  showAddSheet.value = true
}
function openEditSheet(index) {
  const list = events[selectedDate.value] || []
  const event = list[index]
  if (!event) return
  editingEvent.value = event
  showDaySheet.value = false
  showAddSheet.value = true
}
function closeAddSheet() {
  showAddSheet.value = false
  editingEvent.value = null
  showDaySheet.value = true
}
function handleSaveEvent(event) {
  if (editingEvent.value) {
    updateEvent(selectedDate.value, editingEvent.value.id, event)
  } else {
    addEvent(selectedDate.value, event)
  }
  closeAddSheet()
}
function handleDeleteFromSheet() {
  if (!editingEvent.value) return
  const list = events[selectedDate.value] || []
  const idx = list.findIndex(e => e.id === editingEvent.value.id)
  if (idx !== -1) deleteEvent(selectedDate.value, idx)
  closeAddSheet()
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
    </template>

    <YearView
      v-else
      :year="viewYear"
      :year-label="yearLabel"
      @select-month="handleSelectMonth"
      @prev-year="goPrevYear"
      @next-year="goNextYear"
    />

    <button v-if="!showDaySheet" class="today-fab" @click="goToday">วันนี้</button>

    <DaySheet
      :show="showDaySheet"
      :selected-date="selectedDate"
      :events="events"
      @add="openAddSheet"
      @edit-event="openEditSheet"
      @change-date="handleChangeDate"
      @close="showDaySheet = false"
    />

    <EventSheet
      :show="showAddSheet"
      :date-label="sheetDateLabel"
      :editing-event="editingEvent"
      @save="handleSaveEvent"
      @cancel="closeAddSheet"
      @delete="handleDeleteFromSheet"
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