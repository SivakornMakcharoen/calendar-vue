<script setup>
import Icon from './Icon.vue'

defineProps({
  yearLabel: { type: [String, Number], required: true },
  theme: { type: String, required: true }, // 'dark' | 'light'
  syncStatus: { type: String, default: 'off' },
})

defineEmits(['toggle-theme', 'reset', 'toggle-year', 'add', 'open-sync'])
</script>

<template>
  <div class="header">
    <button class="year-chip" title="มุมมองปี" @click="$emit('toggle-year')">
      <Icon name="chevronLeft" :size="18" />{{ yearLabel }}
    </button>
    <div class="header-icons">
      <button class="icon-btn" title="มุมมองปี" @click="$emit('toggle-year')">
        <Icon name="grid" :size="17" />
      </button>
      <button class="icon-btn" title="สลับธีม" @click="$emit('toggle-theme')">
        <Icon :name="theme === 'dark' ? 'moon' : 'sun'" :size="17" />
      </button>
      <button
        class="icon-btn"
        :class="{ 'sync-active': syncStatus === 'synced' }"
        title="ซิงค์ข้ามอุปกรณ์"
        @click="$emit('open-sync')"
      >
        <Icon name="cloud" :size="17" />
      </button>
      <button class="icon-btn" title="เคลียร์ข้อมูลทั้งหมด" @click="$emit('reset')">
        <Icon name="trash" :size="17" />
      </button>
      <button class="icon-btn add-btn" title="เพิ่มกิจกรรม" @click="$emit('add')">
        <Icon name="plus" :size="20" />
      </button>
    </div>
  </div>
</template>
