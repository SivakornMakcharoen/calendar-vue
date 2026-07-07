<script setup>
import { ref, watch } from 'vue'
import ColorPicker from './ColorPicker.vue'
import { DEFAULT_EVENT_COLOR } from '../data/constants'

const props = defineProps({
  show: { type: Boolean, required: true },
  dateLabel: { type: String, required: true },
})

const emit = defineEmits(['save', 'cancel'])

const title = ref('')
const allDay = ref(false)
const startTime = ref('09:00')
const endTime = ref('10:00')
const color = ref(DEFAULT_EVENT_COLOR)
const titleInput = ref(null)

// Reset the form fields whenever the sheet is opened
watch(() => props.show, async (isShown) => {
  if (isShown) {
    title.value = ''
    allDay.value = false
    startTime.value = '09:00'
    endTime.value = '10:00'
    color.value = DEFAULT_EVENT_COLOR
    await new Promise(r => setTimeout(r, 200))
    titleInput.value?.focus()
  }
})

// If the end time ends up before (or equal to) the start time, nudge it an
// hour later so the range always makes sense — mirrors how the native
// Calendar app keeps the end time in sync when you drag the start later.
watch(startTime, (newStart) => {
  if (!allDay.value && endTime.value <= newStart) {
    const [h, m] = newStart.split(':').map(Number)
    const nextHour = (h + 1) % 24
    endTime.value = `${String(nextHour).padStart(2, '0')}:${String(m).padStart(2, '0')}`
  }
})

function handleSave() {
  const trimmed = title.value.trim()
  if (!trimmed) return
  emit('save', {
    title: trimmed,
    allDay: allDay.value,
    startTime: allDay.value ? '' : startTime.value,
    endTime: allDay.value ? '' : endTime.value,
    color: color.value,
  })
}
</script>

<template>
  <div class="overlay" v-if="show" @click.self="$emit('cancel')">
    <div class="sheet">
      <div class="sheet-title">เพิ่มกิจกรรม · {{ dateLabel }}</div>

      <div class="field-label">ชื่อกิจกรรม</div>
      <input
        ref="titleInput"
        class="field-input"
        v-model="title"
        placeholder="เช่น ประชุมทีม"
        maxlength="60"
      >

      <div class="field-group">
        <div class="field-row">
          <span class="field-row-label">ทั้งวัน</span>
          <label class="switch">
            <input type="checkbox" v-model="allDay">
            <span class="switch-track"><span class="switch-thumb" /></span>
          </label>
        </div>

        <template v-if="!allDay">
          <div class="field-row">
            <span class="field-row-label">เริ่ม</span>
            <input class="time-pill" type="time" v-model="startTime">
          </div>
          <div class="field-row">
            <span class="field-row-label">สิ้นสุด</span>
            <input class="time-pill" type="time" v-model="endTime">
          </div>
        </template>
      </div>

      <div class="field-label">สี</div>
      <ColorPicker v-model="color" />

      <div class="sheet-btns">
        <button class="sheet-btn cancel" @click="$emit('cancel')">ยกเลิก</button>
        <button class="sheet-btn save" @click="handleSave">บันทึก</button>
      </div>
    </div>
  </div>
</template>
