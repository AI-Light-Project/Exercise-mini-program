<template>
  <view class="workout-page">
    <!-- ============ Queue Mode ============ -->
    <template v-if="!isTraining && !workoutDone">
      <text class="workout-page__title">训练队列</text>

      <!-- Queue list -->
      <view v-if="queue.length" class="workout-page__queue">
        <fit-exercise-list
          :exercises="queue"
          show-index
          show-remove
          @item-tap="onItemTap"
          @item-remove="removeFromQueue"
        />
      </view>

      <!-- Empty state -->
      <view v-else class="workout-page__empty">
        <uni-icons type="list" size="48" color="var(--c-muted)" />
        <text class="workout-page__empty-title">训练队列为空</text>
        <text class="workout-page__empty-desc">浏览动作并添加到队列</text>
      </view>

      <!-- Quick start section -->
      <view class="workout-page__quick">
        <view class="workout-page__quick-title-wrap">
          <view class="workout-page__quick-accent" />
          <text class="workout-page__quick-title">快速开始</text>
        </view>
        <view class="workout-page__quick-buttons">
          <view class="workout-page__quick-btn workout-page__quick-btn--outline" @tap="goPlanGenerator">
            <uni-icons type="compose" size="18" color="var(--c-accent)" />
            <text class="workout-page__quick-btn-text">生成计划</text>
          </view>
          <view class="workout-page__quick-btn workout-page__quick-btn--surface" @tap="startRandomMode">
            <uni-icons type="shuffle" size="18" color="var(--c-ink)" />
            <text class="workout-page__quick-btn-text">随机训练</text>
          </view>
          <view class="workout-page__quick-btn workout-page__quick-btn--surface" @tap="startBodyweightMode">
            <uni-icons type="person" size="18" color="var(--c-ink)" />
            <text class="workout-page__quick-btn-text">自重训练</text>
          </view>
        </view>
      </view>
    </template>

    <!-- ============ Training Mode ============ -->
    <template v-if="isTraining && currentExercise">
      <!-- Progress header -->
      <view class="workout-page__progress-header">
        <text class="workout-page__progress">
          {{ currentIndex + 1 }} / {{ trainingList.length }}
        </text>
      </view>

      <!-- GIF viewer -->
      <view class="workout-page__viewer">
        <fit-gif-viewer :media-id="currentExercise.media_id" size="large" />
      </view>

      <!-- Exercise info -->
      <text class="workout-page__ex-name">{{ currentExercise.name }}</text>
      <view class="workout-page__ex-tags">
        <fit-tag-chip v-if="currentExercise.target_zh" :text="currentExercise.target_zh" type="target" />
        <fit-tag-chip v-if="currentExercise.equipment_zh" :text="currentExercise.equipment_zh" type="equipment" />
      </view>

      <!-- Timer -->
      <view class="workout-page__timer-wrap">
        <fit-timer-display
          :display="timer.display.value"
          :is-running="timer.isRunning.value"
          :progress="timer.progress.value"
          @toggle="timer.toggle"
          @reset="timer.reset"
        />
      </view>

      <!-- Sets indicator -->
      <view class="workout-page__sets-wrap">
        <fit-sets-indicator
          :total="currentSetsTotal"
          :current="currentSets"
          @set-tap="markSet"
        />
      </view>

      <!-- Navigation buttons -->
      <view class="workout-page__nav">
        <view
          v-if="currentIndex > 0"
          class="workout-page__nav-btn workout-page__nav-btn--secondary"
          @tap="prevExercise"
        >
          <uni-icons type="left" size="16" color="var(--c-ink)" />
          <text class="workout-page__nav-btn-text">上一个</text>
        </view>
        <view
          class="workout-page__nav-btn workout-page__nav-btn--primary"
          @tap="nextExercise"
        >
          <text class="workout-page__nav-btn-text">
            {{ isLastExercise ? '完成训练' : '下一个' }}
          </text>
          <uni-icons type="right" size="16" color="var(--c-bg)" />
        </view>
      </view>
    </template>

    <!-- ============ Workout Done ============ -->
    <template v-if="workoutDone">
      <view class="workout-page__done">
        <uni-icons type="flag" size="64" color="var(--c-accent)" />
        <text class="workout-page__done-title">训练完成</text>
        <view class="workout-page__done-stats">
          <fit-stat-block :value="doneExerciseCount" label="个动作" accent />
          <fit-stat-block :value="doneDurationText" label="时长" />
        </view>
        <view class="workout-page__done-btn" @tap="backToQueue">
          <text class="workout-page__done-btn-text">返回</text>
        </view>
      </view>
    </template>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad, onShow, onUnload } from '@dcloudio/uni-app'
import { useExerciseStore } from '@/stores/exercise'
import { useWorkoutStore } from '@/stores/workout'
import { useTimer } from '@/composables/useTimer'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()

const currentMode = ref('queue') // 'queue', 'random', 'bodyweight'
const queue = ref([])
const isTraining = ref(false)
const workoutDone = ref(false)
const trainingList = ref([])
const currentIndex = ref(0)
const currentExercise = ref(null)
const currentSets = ref(0)
const currentSetsTotal = ref(3)
const doneExerciseCount = ref(0)
const doneDurationText = ref('')
const startTime = ref(null)

const timer = useTimer(60)

const isLastExercise = computed(() => {
  return currentIndex.value >= trainingList.value.length - 1
})

onLoad((options) => {
  if (options.mode === 'random') startRandomMode()
  else if (options.mode === 'bodyweight') startBodyweightMode()
})

onShow(() => {
  if (!isTraining.value && currentMode.value === 'queue') {
    queue.value = workoutStore.getQueue()
  }
})

onUnload(() => {
  timer.pause()
})

function loadQueue() { queue.value = workoutStore.getQueue() }

function removeFromQueue(id) {
  workoutStore.removeFromQueue(id)
  queue.value = workoutStore.getQueue()
}

function clearQueue() {
  uni.showModal({
    title: '确认清空',
    content: '确定清空训练队列？',
    success: (res) => {
      if (res.confirm) {
        workoutStore.setQueue([])
        queue.value = []
      }
    }
  })
}

function goPlanGenerator() {
  uni.navigateTo({ url: '/pages/plan-generator/plan-generator' })
}

function onItemTap(exercise) {
  uni.navigateTo({
    url: `/pages/detail/detail?id=${exercise.id}&category=${exercise.category}`
  })
}

function startRandomMode() {
  const allKeys = exerciseStore.getAllKeys()
  let all = []
  allKeys.forEach(key => {
    exerciseStore.loadByCategory(key).forEach(ex => {
      all.push(formatEx(ex, key))
    })
  })
  const shuffled = all.sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, Math.min(6, shuffled.length))
  currentMode.value = 'random'
  trainingList.value = selected
  currentIndex.value = 0
  beginTraining(selected[0])
}

function startBodyweightMode() {
  const allKeys = exerciseStore.getAllKeys()
  let bodyweight = []
  allKeys.forEach(key => {
    exerciseStore.loadByCategory(key).forEach(ex => {
      if (ex.equipment && ex.equipment.toLowerCase() === 'body weight') {
        bodyweight.push(formatEx(ex, key))
      }
    })
  })
  const shuffled = bodyweight.sort(() => Math.random() - 0.5)
  const selected = shuffled.slice(0, Math.min(6, shuffled.length))
  currentMode.value = 'bodyweight'
  trainingList.value = selected
  currentIndex.value = 0
  beginTraining(selected[0])
}

function formatEx(ex, key) {
  return {
    id: ex.id, name: ex.name,
    category: ex.category || key,
    target_zh: exerciseStore.formatTarget(ex.target, workoutStore.lang),
    equipment_zh: exerciseStore.formatEquipment(ex.equipment, workoutStore.lang),
    media_id: ex.media_id, sets: ex.sets || 3
  }
}

function startTraining() {
  if (queue.value.length === 0) return
  trainingList.value = queue.value.map(item => ({ ...item, sets: item.sets || 3 }))
  currentIndex.value = 0
  beginTraining(trainingList.value[0])
}

function beginTraining(exercise) {
  isTraining.value = true
  workoutDone.value = false
  currentExercise.value = exercise
  currentSetsTotal.value = exercise.sets || 3
  currentSets.value = 0
  timer.reset()
  startTime.value = Date.now()
}

function markSet(index) {
  currentSets.value = index
  uni.vibrateShort({ type: 'light' })
}

function prevExercise() {
  const idx = currentIndex.value - 1
  if (idx >= 0) switchExercise(idx)
}

function nextExercise() {
  const idx = currentIndex.value + 1
  if (idx < trainingList.value.length) switchExercise(idx)
  else finishWorkout()
}

function switchExercise(index) {
  const exercise = trainingList.value[index]
  currentIndex.value = index
  currentExercise.value = exercise
  currentSetsTotal.value = exercise.sets || 3
  currentSets.value = 0
  timer.reset()
}

function finishWorkout() {
  timer.pause()
  const duration = Math.floor((Date.now() - startTime.value) / 1000)
  const mins = Math.floor(duration / 60)
  const secs = duration % 60
  doneDurationText.value = mins > 0 ? mins + 'm ' + secs + 's' : secs + 's'
  doneExerciseCount.value = trainingList.value.length

  workoutStore.saveRecord({
    date: new Date().toISOString().split('T')[0],
    exercises: trainingList.value.map(ex => ({ id: ex.id, name: ex.name, sets: currentSetsTotal.value })),
    duration,
    mode: currentMode.value
  })

  if (currentMode.value === 'queue') workoutStore.setQueue([])

  isTraining.value = false
  workoutDone.value = true
}

function backToQueue() {
  currentMode.value = 'queue'
  isTraining.value = false
  workoutDone.value = false
  trainingList.value = []
  loadQueue()
}
</script>

<style lang="scss" scoped>
.workout-page {
  min-height: 100vh;
  padding: var(--sp-xl);
  box-sizing: border-box;
  background: var(--c-bg);

  /* ===== Queue Mode ===== */
  &__title {
    display: block;
    font-family: var(--font-display);
    font-size: 48rpx;
    letter-spacing: 0.12em;
    color: var(--c-ink);
    text-transform: uppercase;
  }

  &__queue {
    margin-top: var(--sp-xl);
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  /* Empty state */
  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 120rpx 0;
    gap: 16rpx;
  }

  &__empty-title {
    font-family: var(--font-display);
    font-size: 32rpx;
    letter-spacing: 0.08em;
    color: var(--c-ink);
    margin-top: var(--sp-md);
  }

  &__empty-desc {
    font-size: 24rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
  }

  /* Quick start */
  &__quick {
    margin-top: var(--sp-2xl);
  }

  &__quick-title-wrap {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16rpx;
    margin-bottom: var(--sp-lg);
  }

  &__quick-accent {
    width: 4rpx;
    height: 36rpx;
    background: var(--c-accent);
    transform: rotate(25deg);
  }

  &__quick-title {
    font-family: var(--font-display);
    font-size: 32rpx;
    letter-spacing: 0.1em;
    color: var(--c-ink);
    text-transform: uppercase;
  }

  &__quick-buttons {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
  }

  &__quick-btn {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    height: 88rpx;
    border-radius: var(--r-md);

    &--outline {
      background: transparent;
      border: 2rpx solid var(--c-accent);
    }

    &--surface {
      background: var(--c-surface);
    }
  }

  &__quick-btn-text {
    font-size: 26rpx;
    color: var(--c-ink);
    letter-spacing: 0.06em;
  }

  /* ===== Training Mode ===== */
  &__progress-header {
    display: flex;
    flex-direction: row;
    justify-content: flex-end;
    margin-bottom: var(--sp-lg);
  }

  &__progress {
    font-family: var(--font-display);
    font-size: 32rpx;
    letter-spacing: 0.1em;
    color: var(--c-muted);
  }

  &__viewer {
    border-radius: var(--r-lg);
    overflow: hidden;
  }

  &__ex-name {
    display: block;
    margin-top: var(--sp-xl);
    font-family: var(--font-display);
    font-size: 40rpx;
    letter-spacing: 0.1em;
    color: var(--c-ink);
    text-transform: uppercase;
  }

  &__ex-tags {
    display: flex;
    flex-direction: row;
    gap: 12rpx;
    flex-wrap: wrap;
    margin-top: var(--sp-sm);
  }

  &__timer-wrap {
    display: flex;
    justify-content: center;
    margin-top: var(--sp-2xl);
  }

  &__sets-wrap {
    display: flex;
    justify-content: center;
    margin-top: var(--sp-xl);
  }

  &__nav {
    display: flex;
    flex-direction: row;
    gap: 24rpx;
    margin-top: var(--sp-2xl);
  }

  &__nav-btn {
    flex: 1;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    height: 88rpx;
    border-radius: var(--r-md);

    &--primary {
      background: var(--c-accent);
    }

    &--secondary {
      background: var(--c-surface);
    }
  }

  &__nav-btn-text {
    font-size: 26rpx;
    color: var(--c-ink);
    letter-spacing: 0.06em;
  }

  /* ===== Workout Done ===== */
  &__done {
    display: flex;
    flex-direction: column;
    align-items: center;
    padding-top: 120rpx;
  }

  &__done-title {
    display: block;
    margin-top: var(--sp-xl);
    font-family: var(--font-display);
    font-size: 56rpx;
    letter-spacing: 0.12em;
    color: var(--c-ink);
    text-transform: uppercase;
  }

  &__done-stats {
    display: flex;
    flex-direction: row;
    justify-content: center;
    gap: var(--sp-2xl);
    margin-top: 64rpx;
  }

  &__done-btn {
    margin-top: var(--sp-2xl);
    background: var(--c-accent);
    border-radius: var(--r-md);
    padding: 0 64rpx;
    height: 88rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__done-btn-text {
    font-size: 28rpx;
    color: var(--c-bg);
    letter-spacing: 0.06em;
    font-weight: 500;
  }
}
</style>