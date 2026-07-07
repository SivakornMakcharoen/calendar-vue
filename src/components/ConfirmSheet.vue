<script setup>
defineProps({
  show: { type: Boolean, required: true },
  message: { type: String, required: true },
  confirmLabel: { type: String, default: 'ยืนยัน' },
})

const emit = defineEmits(['confirm', 'cancel'])
</script>

<template>
  <div class="confirm-overlay" v-if="show" @click.self="emit('cancel')">
    <div class="confirm-wrap">
      <div class="confirm-card">
        <div class="confirm-message">{{ message }}</div>
        <button class="confirm-action danger" @click="emit('confirm')">{{ confirmLabel }}</button>
      </div>
      <button class="confirm-action cancel" @click="emit('cancel')">ยกเลิก</button>
    </div>
  </div>
</template>

<style scoped>
.confirm-overlay {
  position: fixed; inset: 0; background: rgba(0, 0, 0, 0.55);
  display: flex; align-items: center; justify-content: center;
  z-index: 80; padding: 20px;
}
.confirm-wrap { width: 100%; max-width: 320px; display: flex; flex-direction: column; gap: 8px; }
.confirm-card {
  background: #232326; border-radius: 20px; padding: 20px 18px 16px;
  animation: pop 0.18s ease;
}
.confirm-message {
  color: #fff; font-size: 17px; font-weight: 600; text-align: center;
  line-height: 1.4; margin-bottom: 16px;
}
.confirm-action {
  width: 100%; border: none; border-radius: 14px; padding: 13px;
  font-size: 16px; font-weight: 700; font-family: inherit;
}
.confirm-action.danger { background: #35353a; color: var(--red); }
.confirm-action.cancel { background: #232326; color: #fff; }
@keyframes pop {
  from { transform: scale(0.92); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>
