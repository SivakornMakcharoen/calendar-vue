<script setup>
import { ref, computed, watch, nextTick } from 'vue'
import ColorPicker from './ColorPicker.vue'
import ConfirmSheet from './ConfirmSheet.vue'
import { DEFAULT_EVENT_COLOR } from '../data/constants'

const props = defineProps({
  show: { type: Boolean, required: true },
  dateLabel: { type: String, required: true },
  // When set, the sheet opens pre-filled in "edit" mode for this event
  // instead of a blank "add" form, and shows a delete option.
  editingEvent: { type: Object, default: null },
})

const emit = defineEmits(['save', 'cancel', 'delete'])

const title = ref('')
const allDay = ref(false)
const startTime = ref('09:00')
const endTime = ref('10:00')
const color = ref(DEFAULT_EVENT_COLOR)
const titleInput = ref(null)
const pendingDelete = ref(false)

const isEditing = computed(() => !!props.editingEvent)
const sheetTitle = computed(() => isEditing.value ? 'แก้ไขกิจกรรม' : 'เพิ่มกิจกรรม')
const saveLabel = computed(() => isEditing.value ? 'บันทึกการแก้ไข' : 'บันทึก')

// Reset (or pre-fill, in edit mode) the form fields whenever the sheet opens.
watch(() => props.show, async (isShown) => {
  if (isShown) {
    const e = props.editingEvent
    if (e) {
      title.value = e.title || ''
      allDay.value = !!e.allDay
      startTime.value = e.startTime || e.time || '09:00'
      endTime.value = e.endTime || '10:00'
      color.value = e.color || DEFAULT_EVENT_COLOR
    } else {
      title.value = ''
      allDay.value = false
      startTime.value = '09:00'
      endTime.value = '10:00'
      color.value = DEFAULT_EVENT_COLOR
    }
    pendingDelete.value = false
    await nextTick()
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
function confirmDelete() {
  pendingDelete.value = false
  emit('delete')
}
</script>

<template>
  <div class="overlay" v-if="show" @click.self="$emit('cancel')">
    <div class="sheet">
      <div class="sheet-title">{{ sheetTitle }} · {{ dateLabel }}</div>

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
        <button class="sheet-btn save" @click="handleSave">{{ saveLabel }}</button>
      </div>

      <button v-if="isEditing" class="sheet-delete-link" @click="pendingDelete = true">
        ลบกิจกรรมนี้
      </button>
    </div>

    <ConfirmSheet
      :show="pendingDelete"
      message="คุณแน่ใจหรือไม่ว่าคุณต้องการลบกิจกรรมนี้"
      confirm-label="ลบกิจกรรม"
      @confirm="confirmDelete"
      @cancel="pendingDelete = false"
    />
  </div>
</template>
