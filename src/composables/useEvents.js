import { reactive, ref } from 'vue'
import { initializeApp } from 'firebase/app'
import {
  getFirestore, collection, doc, query, where,
  onSnapshot, setDoc, deleteDoc, getDocs,
} from 'firebase/firestore'
import { firebaseConfig } from '../firebaseConfig'

const STORAGE_KEY = 'myCalendarEvents'
const SYNC_CODE_KEY = 'myCalendarSyncCode'

function loadEvents() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}')
    // Older data saved before sync existed might not have an id per event.
    // Every event needs a stable id so we can match adds/deletes across devices.
    Object.values(data).forEach(list => {
      list.forEach(e => { if (!e.id) e.id = crypto.randomUUID() })
    })
    return data
  } catch (e) {
    return {}
  }
}

// Single shared reactive store so every component sees the same data.
// This always acts as a local cache/offline copy, synced or not.
const events = reactive(loadEvents())

const isSyncConfigured = !!(firebaseConfig.apiKey && firebaseConfig.projectId)
let db = null
let eventsCol = null
if (isSyncConfigured) {
  const app = initializeApp(firebaseConfig)
  db = getFirestore(app)
  eventsCol = collection(db, 'events')
}

const syncCode = ref(localStorage.getItem(SYNC_CODE_KEY) || '')
// 'off' | 'connecting' | 'synced' | 'error'
const syncStatus = ref('off')
let unsubscribe = null

function persist() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(events))
}

function upsertLocal(dateStr, event) {
  if (!events[dateStr]) events[dateStr] = []
  const list = events[dateStr]
  const idx = list.findIndex(e => e.id === event.id)
  if (idx === -1) list.push(event)
  else list[idx] = event
  list.sort(sortKey)
}

// All-day events float to the top (like the native Calendar app), then
// everything else sorts by start time; `time` covers events saved before
// start/end times existed.
function sortKey(a, b) {
  if (!!a.allDay !== !!b.allDay) return a.allDay ? -1 : 1
  const at = a.startTime || a.time || '99:99'
  const bt = b.startTime || b.time || '99:99'
  return at.localeCompare(bt)
}

function removeLocalById(id) {
  for (const dateStr of Object.keys(events)) {
    const before = events[dateStr].length
    events[dateStr] = events[dateStr].filter(e => e.id !== id)
    if (events[dateStr].length === 0) delete events[dateStr]
    if (events[dateStr]?.length !== before) break
  }
}

function docToEvent(docSnap) {
  const data = docSnap.data()
  return {
    id: docSnap.id,
    title: data.title,
    time: data.time || '',
    allDay: !!data.allDay,
    startTime: data.startTime || '',
    endTime: data.endTime || '',
    color: data.color || '',
  }
}

// Push whatever is currently in the local cache up to this sync code,
// so events added before sync was turned on join the shared calendar too.
async function pushLocalToRemote(code) {
  const writes = []
  for (const dateStr of Object.keys(events)) {
    for (const ev of events[dateStr]) {
      writes.push(setDoc(doc(eventsCol, ev.id), {
        syncCode: code,
        date: dateStr,
        title: ev.title,
        time: ev.time || null,
        allDay: !!ev.allDay,
        startTime: ev.startTime || null,
        endTime: ev.endTime || null,
        color: ev.color || null,
      }))
    }
  }
  await Promise.all(writes)
}

function attachListener(code) {
  if (!eventsCol || !code) return
  if (unsubscribe) unsubscribe()
  syncStatus.value = 'connecting'

  const q = query(eventsCol, where('syncCode', '==', code))
  unsubscribe = onSnapshot(
    q,
    (snapshot) => {
      snapshot.docChanges().forEach((change) => {
        if (change.type === 'added' || change.type === 'modified') {
          const data = change.doc.data()
          upsertLocal(data.date, docToEvent(change.doc))
        } else if (change.type === 'removed') {
          removeLocalById(change.doc.id)
        }
      })
      persist()
      syncStatus.value = 'synced'
    },
    (error) => {
      console.error('[sync] listener failed', error)
      syncStatus.value = 'error'
    }
  )
}

async function enableSync(code) {
  const trimmed = code.trim()
  if (!trimmed || !isSyncConfigured) return
  syncCode.value = trimmed
  localStorage.setItem(SYNC_CODE_KEY, trimmed)
  syncStatus.value = 'connecting'
  try {
    await pushLocalToRemote(trimmed)
  } catch (e) {
    console.error('[sync] initial push failed', e)
  }
  attachListener(trimmed)
}

function disableSync() {
  if (unsubscribe) unsubscribe()
  unsubscribe = null
  syncCode.value = ''
  localStorage.removeItem(SYNC_CODE_KEY)
  syncStatus.value = 'off'
}

// Reconnect automatically if a sync code was already saved from a previous session.
if (syncCode.value) attachListener(syncCode.value)

export function useEvents() {
  async function addEvent(dateStr, event) {
    const withId = { ...event, id: crypto.randomUUID() }
    upsertLocal(dateStr, withId)
    persist()

    if (eventsCol && syncCode.value) {
      try {
        await setDoc(doc(eventsCol, withId.id), {
          syncCode: syncCode.value,
          date: dateStr,
          title: withId.title,
          time: withId.time || null,
          allDay: !!withId.allDay,
          startTime: withId.startTime || null,
          endTime: withId.endTime || null,
          color: withId.color || null,
        })
      } catch (e) {
        console.error('[sync] add failed', e)
      }
    }
  }

  async function updateEvent(dateStr, id, patch) {
    const list = events[dateStr]
    if (!list) return
    const idx = list.findIndex(e => e.id === id)
    if (idx === -1) return
    const updated = { ...list[idx], ...patch, id }
    list[idx] = updated
    list.sort(sortKey)
    persist()

    if (eventsCol && syncCode.value) {
      try {
        await setDoc(doc(eventsCol, id), {
          syncCode: syncCode.value,
          date: dateStr,
          title: updated.title,
          time: updated.time || null,
          allDay: !!updated.allDay,
          startTime: updated.startTime || null,
          endTime: updated.endTime || null,
          color: updated.color || null,
        })
      } catch (e) {
        console.error('[sync] update failed', e)
      }
    }
  }

  async function deleteEvent(dateStr, index) {
    const list = events[dateStr]
    if (!list) return
    const [removed] = list.splice(index, 1)
    if (events[dateStr].length === 0) delete events[dateStr]
    persist()

    if (eventsCol && syncCode.value && removed) {
      try {
        await deleteDoc(doc(eventsCol, removed.id))
      } catch (e) {
        console.error('[sync] delete failed', e)
      }
    }
  }

  async function clearAll() {
    const codeAtCall = syncCode.value
    Object.keys(events).forEach(key => delete events[key])
    persist()

    if (eventsCol && codeAtCall) {
      try {
        const q = query(eventsCol, where('syncCode', '==', codeAtCall))
        const snap = await getDocs(q)
        await Promise.all(snap.docs.map(d => deleteDoc(d.ref)))
      } catch (e) {
        console.error('[sync] clear failed', e)
      }
    }
  }

  return {
    events,
    addEvent,
    updateEvent,
    deleteEvent,
    clearAll,
    syncCode,
    syncStatus,
    enableSync,
    disableSync,
    isSyncConfigured,
  }
}
