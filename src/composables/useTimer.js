import { ref, computed, onUnmounted } from 'vue'

export function useTimer(initialSeconds = 60) {
  const seconds = ref(initialSeconds)
  const isRunning = ref(false)
  let intervalId = null

  const display = computed(() => {
    const m = Math.floor(seconds.value / 60)
    const s = seconds.value % 60
    return String(m).padStart(2, '0') + ':' + String(s).padStart(2, '0')
  })

  const progress = computed(() => {
    return 1 - seconds.value / initialSeconds
  })

  function start() {
    if (isRunning.value) return
    isRunning.value = true
    intervalId = setInterval(() => {
      if (seconds.value <= 0) {
        pause()
        return false
      }
      seconds.value--
    }, 1000)
  }

  function pause() {
    isRunning.value = false
    if (intervalId) {
      clearInterval(intervalId)
      intervalId = null
    }
  }

  function toggle() {
    isRunning.value ? pause() : start()
  }

  function reset() {
    pause()
    seconds.value = initialSeconds
  }

  function setSeconds(val) {
    pause()
    seconds.value = val
  }

  onUnmounted(() => {
    pause()
  })

  return {
    seconds,
    isRunning,
    display,
    progress,
    start,
    pause,
    toggle,
    reset,
    setSeconds
  }
}
