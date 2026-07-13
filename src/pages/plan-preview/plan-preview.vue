<template>
  <view class="pp-page">
    <!-- Page title -->
    <text class="pp-page__title">训练计划</text>

    <!-- Plan summary bar -->
    <view v-if="plan" class="pp-page__summary">
      <text class="pp-page__summary-goal">{{ getGoalName() }}</text>
      <text class="pp-page__summary-dot"> . </text>
      <text class="pp-page__summary-text">{{ getDurationText() }}</text>
      <text class="pp-page__summary-dot"> . </text>
      <text class="pp-page__summary-text">预计{{ formatDuration(plan.estimatedDuration) }}</text>
    </view>

    <!-- Plan sections -->
    <template v-if="plan">
      <!-- Warmup -->
      <view class="pp-page__section">
        <fit-plan-section
          title="热身"
          icon="flag"
          :section-index="0"
          :exercises="plan.warmup"
          @replace="handleReplace"
          @tap="handleExerciseTap"
        />
      </view>

      <!-- Main -->
      <view class="pp-page__section">
        <fit-plan-section
          title="正式训练"
          icon="dumbbell"
          :section-index="1"
          :exercises="plan.main"
          @replace="handleReplace"
          @tap="handleExerciseTap"
        />
      </view>

      <!-- Cooldown -->
      <view class="pp-page__section">
        <fit-plan-section
          title="拉伸放松"
          icon="heart"
          :section-index="2"
          :exercises="plan.cooldown"
          @replace="handleReplace"
          @tap="handleExerciseTap"
        />
      </view>
    </template>

    <!-- Bottom action bar -->
    <view class="pp-page__action-bar">
      <view class="pp-page__btn pp-page__btn--accent" @tap="startTraining">
        <text class="pp-page__btn-text pp-page__btn-text--accent">开始训练</text>
      </view>
      <view class="pp-page__btn pp-page__btn--secondary" @tap="savePlan">
        <text class="pp-page__btn-text">保存计划</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePlanStore } from '@/stores/plan'
import { useWorkoutStore } from '@/stores/workout'
import { useExerciseStore } from '@/stores/exercise'
import { goalMap } from '@/utils/plan-engine'

const planStore = usePlanStore()
const workoutStore = useWorkoutStore()
const exerciseStore = useExerciseStore()

const plan = ref(null)

onLoad(() => {
  plan.value = planStore.currentPlan || null
  if (!plan.value) {
    uni.showToast({ title: '无计划数据', icon: 'none' })
    setTimeout(() => uni.navigateBack(), 1500)
  }
})

function getGoalName() {
  if (!plan.value) return ''
  const goal = goalMap[plan.value.config.goal]
  return goal ? goal.name.zh : ''
}

function getDurationText() {
  if (!plan.value) return ''
  return plan.value.config.duration + 'min'
}

function formatDuration(seconds) {
  if (!seconds) return ''
  const m = Math.floor(seconds / 60)
  const s = seconds % 60
  return m + '分' + (s > 0 ? s + '秒' : '')
}

function handleReplace(sectionIndex, exerciseIndex) {
  if (!plan.value) return
  const newPlan = planStore.replace(plan.value, sectionIndex, exerciseIndex, plan.value.config.equipment)
  if (newPlan) plan.value = newPlan
}

function handleExerciseTap(exercise) {
  // Could navigate to detail, keep simple for now
}

function startTraining() {
  if (!plan.value) return
  const queue = []
  const sections = ['warmup', 'main', 'cooldown']
  sections.forEach(section => {
    if (plan.value[section]) {
      plan.value[section].forEach(ex => {
        queue.push({
          id: ex.id,
          name: ex.name,
          category: ex.category || '',
          target_zh: exerciseStore.formatTarget(ex.target, workoutStore.lang),
          equipment_zh: exerciseStore.formatEquipment(ex.equipment, workoutStore.lang),
          media_id: ex.media_id,
          sets: ex.sets || 3
        })
      })
    }
  })
  workoutStore.setQueue(queue)
  uni.switchTab({ url: '/pages/workout/workout' })
}

function savePlan() {
  if (!plan.value) return
  planStore.saveHistory(plan.value)
  uni.showToast({ title: '已保存', icon: 'success' })
  setTimeout(() => uni.navigateBack(), 1000)
}
</script>

<style lang="scss" scoped>
.pp-page {
  min-height: 100vh;
  padding: var(--sp-xl);
  padding-bottom: 180rpx;
  box-sizing: border-box;
  background: var(--c-bg);

  &__title {
    display: block;
    font-family: var(--font-display);
    font-size: 48rpx;
    letter-spacing: 0.12em;
    color: var(--c-ink);
    line-height: 1.2;
  }

  /* Summary bar */
  &__summary {
    display: flex;
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
    gap: 8rpx;
    background: var(--c-surface);
    border-radius: var(--r-lg);
    padding: 24rpx 32rpx;
    margin-top: 32rpx;
  }

  &__summary-goal {
    font-size: 28rpx;
    color: var(--c-accent);
    letter-spacing: 0.04em;
    font-weight: 500;
  }

  &__summary-dot {
    font-size: 28rpx;
    color: var(--c-muted);
  }

  &__summary-text {
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.04em;
  }

  /* Sections */
  &__section {
    margin-top: 48rpx;
  }

  /* Action bar */
  &__action-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    padding: 20rpx var(--sp-xl);
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
    background: var(--c-surface);
    z-index: 100;
  }

  &__btn {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    height: 88rpx;
    border-radius: var(--r-md);

    &--accent {
      background: var(--c-accent);
    }

    &--secondary {
      background: var(--c-bg);
    }
  }

  &__btn-text {
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.06em;

    &--accent {
      color: var(--c-bg);
      font-weight: 500;
    }
  }
}
</style>
