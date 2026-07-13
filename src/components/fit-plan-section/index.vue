<template>
  <view class="plan-section">
    <!-- Header -->
    <view class="plan-section__header">
      <view class="plan-section__accent-line" />
      <view class="plan-section__title-wrap">
        <uni-icons :type="icon" size="24" color="var(--c-accent)" />
        <text class="plan-section__title">{{ title }}</text>
      </view>
    </view>

    <!-- Exercise items -->
    <view class="plan-section__items">
      <view
        v-for="(exercise, exIdx) in exercises"
        :key="exercise.id || exIdx"
        :class="['plan-section__item', { 'plan-section__item--active': activeItem === exIdx }]"
        @tap="onItemTap(exercise)"
      >
        <view class="plan-section__item-content">
          <text class="plan-section__item-name">{{ exercise.name }}</text>
          <view class="plan-section__item-meta">
            <text v-if="exercise.sets" class="plan-section__item-meta-text">
              {{ exercise.sets }} x {{ exercise.reps || exercise.duration || '' }}
            </text>
            <text v-if="exercise.rest" class="plan-section__item-meta-text">
              rest {{ exercise.rest }}s
            </text>
          </view>
        </view>
        <view class="plan-section__item-replace" @tap.stop="onReplace(exIdx)">
          <uni-icons type="refreshempty" size="18" color="var(--c-muted)" />
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  title: {
    type: String,
    default: ''
  },
  icon: {
    type: String,
    default: 'flag'
  },
  exercises: {
    type: Array,
    default: () => []
  },
  sectionIndex: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['replace', 'tap'])

const activeItem = ref(-1)

function onReplace(exerciseIndex) {
  emit('replace', props.sectionIndex, exerciseIndex)
}

function onItemTap(exercise) {
  activeItem.value = -1
  emit('tap', exercise)
}
</script>

<style lang="scss" scoped>
.plan-section {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  padding: 24rpx 32rpx;

  &__header {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16rpx;
    position: relative;
  }

  &__accent-line {
    width: 48rpx;
    height: 4rpx;
    background: var(--c-accent);
    transform: rotate(-2deg);
    flex-shrink: 0;
  }

  &__title-wrap {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 12rpx;
  }

  &__title {
    font-family: var(--font-display);
    font-size: 40rpx;
    letter-spacing: 0.1em;
    color: var(--c-accent);
    line-height: 1.2;
  }

  &__items {
    display: flex;
    flex-direction: column;
    gap: 16rpx;
    padding-left: 48rpx;
  }

  &__item {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    border-left: 4rpx solid var(--c-surface);
    padding: 16rpx 16rpx 16rpx 24rpx;
    transition: border-color 0.2s ease;

    &--active {
      border-left-color: var(--c-accent);
    }
  }

  &__item-content {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 6rpx;
    min-width: 0;
  }

  &__item-name {
    font-family: var(--font-display);
    font-size: 28rpx;
    letter-spacing: 0.06em;
    color: var(--c-ink);
    line-height: 1.3;
    word-break: break-word;
  }

  &__item-meta {
    display: flex;
    flex-direction: row;
    gap: 16rpx;
  }

  &__item-meta-text {
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
    line-height: 1.4;
  }

  &__item-replace {
    flex-shrink: 0;
    padding: 8rpx;
    margin-left: 16rpx;
  }
}
</style>
