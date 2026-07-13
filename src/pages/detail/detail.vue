<template>
  <view class="detail-page">
    <!-- GIF Viewer -->
    <view class="detail-page__viewer">
      <fit-gif-viewer
        v-if="exercise"
        :media-id="exercise.media_id"
        size="large"
      />
    </view>

    <!-- Exercise Name -->
    <text v-if="exercise" class="detail-page__name">{{ exercise.name }}</text>

    <!-- Tags Row -->
    <view v-if="exercise" class="detail-page__tags">
      <fit-tag-chip
        v-if="exercise.target_zh || exerciseStore.formatTarget(exercise.target, workoutStore.lang)"
        :text="exercise.target_zh || exerciseStore.formatTarget(exercise.target, workoutStore.lang)"
        type="target"
      />
      <fit-tag-chip
        v-if="exercise.equipment_zh || exerciseStore.formatEquipment(exercise.equipment, workoutStore.lang)"
        :text="exercise.equipment_zh || exerciseStore.formatEquipment(exercise.equipment, workoutStore.lang)"
        type="equipment"
      />
      <fit-tag-chip
        v-if="exercise.body_part"
        :text="exercise.body_part"
        type="equipment"
      />
    </view>

    <!-- Instructions Section -->
    <view v-if="exercise && hasInstructions" class="detail-page__section">
      <view class="detail-page__section-header">
        <view class="detail-page__section-accent" />
        <text class="detail-page__section-title">动作说明</text>
      </view>

      <!-- Paragraph text -->
      <text v-if="exercise.instructions && exercise.instructions.zh" class="detail-page__instructions-text">
        {{ exercise.instructions.zh }}
      </text>

      <!-- Numbered steps -->
      <view v-if="stepsList.length" class="detail-page__steps">
        <view
          v-for="(step, idx) in stepsList"
          :key="idx"
          class="detail-page__step"
        >
          <text class="detail-page__step-num">{{ idx + 1 }}</text>
          <text class="detail-page__step-text">{{ step }}</text>
        </view>
      </view>
    </view>

    <!-- Secondary Muscles -->
    <view
      v-if="exercise && exercise.secondaryMuscles && exercise.secondaryMuscles.length"
      class="detail-page__section"
    >
      <view class="detail-page__section-header">
        <view class="detail-page__section-accent" />
        <text class="detail-page__section-title detail-page__section-title--muted">协同肌群</text>
      </view>
      <view class="detail-page__tags">
        <fit-tag-chip
          v-for="muscle in exercise.secondaryMuscles"
          :key="muscle"
          :text="muscle"
          type="bodypart"
        />
      </view>
    </view>

    <!-- Bottom Action Bar -->
    <view v-if="exercise" class="detail-page__action-bar safe-bottom">
      <view class="detail-page__btn detail-page__btn--accent" @tap="addToQueue">
        <uni-icons type="plus" size="18" color="var(--c-bg)" />
        <text class="detail-page__btn-text">加入队列</text>
      </view>
      <view class="detail-page__btn detail-page__btn--surface" @tap="toggleFavorite">
        <uni-icons
          :type="isFav ? 'heart-filled' : 'heart'"
          size="20"
          :color="isFav ? 'var(--c-accent)' : 'var(--c-muted)'"
        />
        <text class="detail-page__btn-text">收藏</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useExerciseStore } from '@/stores/exercise'
import { useWorkoutStore } from '@/stores/workout'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()

const exercise = ref(null)
const isFav = ref(false)

const stepsList = computed(() => {
  if (!exercise.value || !exercise.value.instruction_steps || !exercise.value.instruction_steps.zh) {
    return []
  }
  const steps = exercise.value.instruction_steps.zh
  return Array.isArray(steps) ? steps : []
})

const hasInstructions = computed(() => {
  if (!exercise.value) return false
  return (
    (exercise.value.instructions && exercise.value.instructions.zh) ||
    stepsList.value.length > 0
  )
})

onLoad((options) => {
  const id = Number(options.id)
  const category = options.category
  const exercises = exerciseStore.loadByCategory(category)
  const found = exercises.find(ex => ex.id === id)
  if (found) {
    exercise.value = found
    isFav.value = workoutStore.isFavorite(found.id)
  }
})

function toggleFavorite() {
  if (!exercise.value) return
  workoutStore.toggleFavorite(exercise.value.id)
  isFav.value = !isFav.value
}

function addToQueue() {
  if (!exercise.value) return
  const ex = exercise.value
  workoutStore.addToQueue({
    id: ex.id,
    name: ex.name,
    category: ex.category,
    target_zh: exerciseStore.formatTarget(ex.target, workoutStore.lang),
    equipment_zh: exerciseStore.formatEquipment(ex.equipment, workoutStore.lang),
    media_id: ex.media_id
  })
  uni.showToast({ title: '已加入队列', icon: 'success' })
}
</script>

<style lang="scss" scoped>
.detail-page {
  min-height: 100vh;
  padding: var(--sp-xl);
  padding-bottom: 180rpx;
  box-sizing: border-box;
  background: var(--c-bg);

  &__viewer {
    border-radius: var(--r-lg);
    overflow: hidden;
  }

  &__name {
    display: block;
    margin-top: var(--sp-xl);
    font-family: var(--font-display);
    font-size: 48rpx;
    letter-spacing: 0.1em;
    color: var(--c-ink);
    line-height: 1.2;
    text-transform: uppercase;
  }

  &__tags {
    display: flex;
    flex-direction: row;
    gap: 12rpx;
    flex-wrap: wrap;
    margin-top: var(--sp-md);
  }

  /* Section */
  &__section {
    margin-top: var(--sp-2xl);
  }

  &__section-header {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16rpx;
    margin-bottom: var(--sp-lg);
  }

  &__section-accent {
    width: 4rpx;
    height: 36rpx;
    background: var(--c-accent);
    transform: rotate(25deg);
  }

  &__section-title {
    font-family: var(--font-display);
    font-size: 32rpx;
    letter-spacing: 0.1em;
    color: var(--c-ink);
    text-transform: uppercase;

    &--muted {
      color: var(--c-muted);
    }
  }

  /* Instructions text */
  &__instructions-text {
    display: block;
    font-size: 28rpx;
    color: var(--c-ink);
    line-height: 1.8;
    letter-spacing: 0.02em;
  }

  /* Numbered steps */
  &__steps {
    display: flex;
    flex-direction: column;
    gap: 0;
  }

  &__step {
    border-left: 2rpx solid var(--c-surface-hover);
    padding-left: 20rpx;
    margin-bottom: 16rpx;
    display: flex;
    flex-direction: row;
    gap: 12rpx;
    align-items: flex-start;
  }

  &__step-num {
    font-family: var(--font-display);
    font-size: 26rpx;
    color: var(--c-accent);
    letter-spacing: 0.04em;
    flex-shrink: 0;
    margin-top: 2rpx;
  }

  &__step-text {
    font-size: 28rpx;
    color: var(--c-ink);
    line-height: 1.7;
    letter-spacing: 0.02em;
    flex: 1;
  }

  /* Action bar */
  &__action-bar {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    display: flex;
    flex-direction: row;
    gap: 24rpx;
    padding: 20rpx var(--sp-xl);
    background: var(--c-surface);
    box-shadow: var(--shadow-float);
    z-index: 100;
  }

  &__btn {
    flex: 1;
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: center;
    gap: 8rpx;
    height: 88rpx;
    border-radius: var(--r-md);

    &--accent {
      background: var(--c-accent);
    }

    &--surface {
      background: var(--c-bg);
    }
  }

  &__btn-text {
    font-size: 26rpx;
    color: var(--c-ink);
    letter-spacing: 0.06em;
  }
}
</style>