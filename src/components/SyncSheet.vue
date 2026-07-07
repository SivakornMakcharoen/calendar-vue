<script setup>
import { ref, watch } from 'vue'

const props = defineProps({
  show: { type: Boolean, required: true },
  syncCode: { type: String, required: true },
  syncStatus: { type: String, required: true }, // 'off' | 'connecting' | 'synced' | 'error'
  isSyncConfigured: { type: Boolean, required: true },
})

const emit = defineEmits(['enable', 'disable', 'close'])

const codeInput = ref('')

watch(() => props.show, (isShown) => {
  if (isShown) codeInput.value = props.syncCode || ''
})

function generateCode() {
  // Short, easy-to-type/share code: 6 groups feels excessive, keep it compact.
  codeInput.value = Math.random().toString(36).slice(2, 8).toUpperCase()
}

function handleEnable() {
  const trimmed = codeInput.value.trim()
  if (!trimmed) return
  emit('enable', trimmed)
}

const statusLabel = {
  off: 'ยังไม่ได้เชื่อมต่อ',
  connecting: 'กำลังเชื่อมต่อ...',
  synced: 'เชื่อมต่อแล้ว ✓',
  error: 'เชื่อมต่อไม่สำเร็จ',
}
</script>

<template>
  <div class="overlay" v-if="show" @click.self="emit('close')">
    <div class="sheet">
      <div class="sheet-title">ซิงค์ข้ามอุปกรณ์</div>

      <template v-if="!isSyncConfigured">
        <div class="empty-hint">
          ยังไม่ได้ตั้งค่า Firebase ในไฟล์ src/firebaseConfig.js — ดูวิธีตั้งค่าใน FIREBASE_SETUP.md
        </div>
      </template>

      <template v-else>
        <div class="field-label">
          สถานะ: {{ statusLabel[syncStatus] }}
        </div>

        <div class="field-label">รหัสซิงค์ (ใส่รหัสเดียวกันทุกอุปกรณ์ที่ต้องการให้ข้อมูลตรงกัน)</div>
        <input
          class="field-input"
          v-model="codeInput"
          placeholder="เช่น A1B2C3"
          maxlength="40"
          :disabled="syncStatus === 'synced'"
        >

        <div class="empty-hint" style="margin-top: 8px;">
          ใครก็ตามที่รู้รหัสนี้จะเห็น/แก้ไขปฏิทินร่วมกันได้ ควรใช้รหัสที่เดายาก และเก็บไว้เฉพาะอุปกรณ์ของคุณ
        </div>

        <div class="sheet-btns">
          <button
            v-if="syncStatus !== 'synced'"
            class="sheet-btn cancel"
            @click="generateCode"
          >สุ่มรหัสใหม่</button>
          <button
            v-if="syncStatus === 'synced'"
            class="sheet-btn cancel"
            @click="emit('disable')"
          >เลิกซิงค์</button>
          <button
            v-if="syncStatus !== 'synced'"
            class="sheet-btn save"
            @click="handleEnable"
          >เชื่อมต่อ</button>
        </div>
      </template>
    </div>
  </div>
</template>
