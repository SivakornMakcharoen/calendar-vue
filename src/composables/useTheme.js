import { ref, watch } from 'vue'

const STORAGE_KEY = 'myCalendarTheme'

const theme = ref(localStorage.getItem(STORAGE_KEY) || 'dark')

function applyToDocument(t) {
  document.documentElement.setAttribute('data-theme', t)
}

// Apply immediately on module load so there's no flash of wrong theme
applyToDocument(theme.value)

watch(theme, (t) => {
  applyToDocument(t)
  localStorage.setItem(STORAGE_KEY, t)
})

export function useTheme() {
  function toggleTheme() {
    theme.value = theme.value === 'dark' ? 'light' : 'dark'
  }
  return { theme, toggleTheme }
}
