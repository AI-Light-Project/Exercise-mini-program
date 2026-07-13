<template>
  <view class="pg-page">
    <!-- Page title -->
    <text class="pg-page__title">生成计划</text>

    <!-- Step indicators -->
    <view class="pg-page__steps">
      <view
        v-for="(step, idx) in steps"
        :key="idx"
        :class="['pg-page__step', { 'pg-page__step--active': currentStep === idx + 1 }]"
      >
        <text class="pg-page__step-num">{{ step.num }}</text>
        <text class="pg-page__step-label">{{ step.label }}</text>
      </view>
      <!-- Connector lines -->
      <view class="pg-page__step-lines">
        <view class="pg-page__step-line" />
        <view class="pg-page__step-line" />
      </view>
    </view>

    <!-- Step 1: Goal selection -->
    <view v-if="currentStep === 1" class="pg-page__section">
      <view class="pg-page__grid">
        <view
          v-for="goal in goals"
          :key="goal.key"
          :class="['pg-page__goal-card', { 'pg-page__goal-card--selected': selectedGoal === goal.key }]"
          @tap="selectedGoal = goal.key"
        >
          <view class="pg-page__goal-icon">
            <uni-icons :type="getGoalIcon(goal.key)" size="28" :color="selectedGoal === goal.key ? 'var(--c-accent)' : 'var(--c-ink)'" />
          </view>
          <text :class="['pg-page__goal-name', { 'pg-page__goal-name--selected': selectedGoal === goal.key }]">
            {{ goal.name }}
          </text>
          <text class="pg-page__goal-name-en">{{ goal.nameEn }}</text>
        </view>
      </view>
    </view>

    <!-- Step 2: Duration selection -->
    <view v-if="currentStep === 2" class="pg-page__section">
      <view class="pg-page__duration-row">
        <scroll-view scroll-x class="pg-page__duration-scroll">
          <view class="pg-page__duration-inner">
            <view
              v-for="dur in durations"
              :key="dur"
              :class="['pg-page__duration-pill', { 'pg-page__duration-pill--selected': selectedDuration === dur }]"
              @tap="selectedDuration = dur"
            >
              <text :class="['pg-page__duration-text', { 'pg-page__duration-text--selected': selectedDuration === dur }]">
                {{ dur }}min
              </text>
            </view>
          </view>
        </scroll-view>
      </view>
    </view>

    <!-- Step 3: Equipment selection -->
    <view v-if="currentStep === 3" class="pg-page__section">
      <view class="pg-page__grid pg-page__grid--eq">
        <view
          v-for="eq in equipmentOptions"
          :key="eq.key"
          :class="['pg-page__goal-card', { 'pg-page__goal-card--selected': selectedEquipment === eq.key }]"
          @tap="selectedEquipment = eq.key"
        >
          <text :class="['pg-page__goal-name', { 'pg-page__goal-name--selected': selectedEquipment === eq.key }]">
            {{ eq.name }}
          </text>
          <text class="pg-page__goal-name-en">{{ eq.nameEn }}</text>
        </view>
      </view>
    </view>

    <!-- Navigation buttons -->
    <view class="pg-page__nav">
      <view
        v-if="currentStep > 1"
        class="pg-page__nav-btn pg-page__nav-btn--secondary"
        @tap="prevStep"
      >
        <text class="pg-page__nav-btn-text">上一步</text>
      </view>
      <view
        class="pg-page__nav-btn pg-page__nav-btn--primary"
        @tap="nextStep"
      >
        <text class="pg-page__nav-btn-text pg-page__nav-btn-text--primary">
          {{ currentStep < 3 ? '下一步' : '生成计划' }}
        </text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { usePlanStore } from '@/stores/plan'
import { useWorkoutStore } from '@/stores/workout'
import { goalMap, durationMap } from '@/utils/plan-engine'

const planStore = usePlanStore()
const workoutStore = useWorkoutStore()

const currentStep = ref(1)
const selectedGoal = ref('')
const selectedDuration = ref(30)
const selectedEquipment = ref('all')

const steps = [
  { num: 1, label: '目标' },
  { num: 2, label: '时长' },
  { num: 3, label: '器材' }
]

const goals = Object.entries(goalMap).map(([key, val]) => ({
  key,
  name: val.name.zh,
  nameEn: val.name.en
}))

const durations = Object.keys(durationMap).map(Number).sort((a, b) => a - b)

const equipmentOptions = [
  { key: 'all', name: '不限', nameEn: 'All' },
  { key: 'bodyweight', name: '自重', nameEn: 'Bodyweight' },
  { key: 'dumbbell', name: '哑铃', nameEn: 'Dumbbell' },
  { key: 'gym', name: '健身房', nameEn: 'Gym' }
]

const goalIconMap = {
  fullbody: 'person',
  upper: 'arrow-up',
  lower: 'arrow-down',
  core: 'target',
  cardio: 'heart-filled',
  chest: 'dumbbell',
  back: 'left',
  shoulders: 'flag'
}

function getGoalIcon(goalKey) {
  return goalIconMap[goalKey] || 'person'
}

function nextStep() {
  if (currentStep.value < 3) currentStep.value++
  else generatePlan()
}

function prevStep() {
  if (currentStep.value > 1) currentStep.value--
}

function generatePlan() {
  if (!selectedGoal.value) {
    uni.showToast({ title: '请选择训练目标', icon: 'none' })
    return
  }
  const plan = planStore.generate({
    goal: selectedGoal.value,
    duration: selectedDuration.value,
    equipment: selectedEquipment.value,
    lang: workoutStore.lang
  })
  if (plan) {
    planStore.currentPlan = plan
    uni.navigateTo({ url: '/pages/plan-preview/plan-preview' })
  } else {
    uni.showToast({ title: '生成失败，请调整选项', icon: 'none' })
  }
}
</script>

<style lang="scss" scoped>
.pg-page {
  min-height: 100vh;
  padding: var(--sp-xl);
  padding-bottom: 200rpx;
  box-sizing: border-box;
  background: var(--c-bg);

  &__title {
    display: block;
    font-family: var(--font-display);
    font-size: 56rpx;
    letter-spacing: 0.12em;
    color: var(--c-ink);
    line-height: 1.2;
  }

  /* Step indicators */
  &__steps {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    margin-top: var(--sp-2xl);
    position: relative;
    gap: 0;
  }

  &__step {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: 8rpx;
    z-index: 1;
    background: var(--c-bg);
    padding: 0 24rpx;
  }

  &__step-num {
    font-family: var(--font-display);
    font-size: 36rpx;
    color: var(--c-muted);
    letter-spacing: 0.06em;
    line-height: 1;

    .pg-page__step--active & {
      color: var(--c-accent);
    }
  }

  &__step-label {
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;

    .pg-page__step--active & {
      color: var(--c-accent);
    }
  }

  &__step-lines {
    position: absolute;
    top: 18rpx;
    left: 25%;
    right: 25%;
    display: flex;
    flex-direction: row;
    gap: 0;
  }

  &__step-line {
    flex: 1;
    height: 2rpx;
    background: var(--c-surface);
  }

  /* Section */
  &__section {
    margin-top: var(--sp-2xl);
  }

  /* Grid */
  &__grid {
    display: flex;
    flex-direction: row;
    flex-wrap: wrap;
    gap: 20rpx;

    &--eq {
      gap: 20rpx;
    }
  }

  &__goal-card {
    width: calc((100% - 20rpx) / 2);
    box-sizing: border-box;
    background: var(--c-surface);
    border-radius: var(--r-md);
    padding: 24rpx;
    border: 2rpx solid transparent;
    transition: border-color 0.2s ease;

    &--selected {
      border-color: var(--c-accent);
    }
  }

  &__goal-icon {
    margin-bottom: 12rpx;
  }

  &__goal-name {
    display: block;
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.04em;

    &--selected {
      color: var(--c-accent);
    }
  }

  &__goal-name-en {
    display: block;
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
    margin-top: 4rpx;
  }

  /* Duration row */
  &__duration-row {
    width: 100%;
  }

  &__duration-scroll {
    white-space: nowrap;
  }

  &__duration-inner {
    display: inline-flex;
    flex-direction: row;
    gap: 20rpx;
    padding: 4rpx 0;
  }

  &__duration-pill {
    display: inline-flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    padding: 20rpx 40rpx;
    border-radius: 999rpx;
    background: var(--c-surface);
    border: 2rpx solid transparent;

    &--selected {
      background: var(--c-accent);
      border-color: var(--c-accent);
    }
  }

  &__duration-text {
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.04em;

    &--selected {
      color: var(--c-bg);
    }
  }

  /* Navigation */
  &__nav {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: row;
    gap: 24rpx;
    padding: 20rpx var(--sp-xl);
    padding-bottom: calc(20rpx + env(safe-area-inset-bottom));
    background: var(--c-surface);
    z-index: 100;
  }

  &__nav-btn {
    flex: 1;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    height: 88rpx;
    border-radius: var(--r-md);

    &--primary {
      background: var(--c-accent);
    }

    &--secondary {
      background: var(--c-bg);
    }
  }

  &__nav-btn-text {
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.06em;

    &--primary {
      color: var(--c-bg);
    }
  }
}
</style>
