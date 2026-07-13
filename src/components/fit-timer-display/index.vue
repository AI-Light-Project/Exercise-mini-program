<template>
  <view class="timer-display">
    <!-- Progress ring + time -->
    <view class="timer-display__ring" :style="ringStyle">
      <view class="timer-display__ring-inner">
        <text class="timer-display__time">{{ display }}</text>
      </view>
    </view>

    <!-- Controls -->
    <view class="timer-display__controls">
      <view class="timer-display__btn timer-display__btn--accent" @tap="$emit('toggle')">
        <uni-icons
          :type="isRunning ? 'pause-filled' : 'play-right-filled'"
          size="28"
          color="var(--c-bg)"
        />
      </view>
      <view class="timer-display__btn timer-display__btn--surface" @tap="$emit('reset')">
        <uni-icons type="refreshempty" size="28" color="var(--c-ink)" />
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  display: {
    type: String,
    default: '00:00'
  },
  isRunning: {
    type: Boolean,
    default: false
  },
  progress: {
    type: Number,
    default: 0
  }
})

defineEmits(['toggle', 'reset'])

const ringStyle = computed(() => {
  const deg = Math.max(0, Math.min(1, props.progress)) * 360
  return {
    background: `conic-gradient(var(--c-accent) ${deg}deg, var(--c-surface) 0deg)`
  }
})
</script>

<style lang="scss" scoped>
.timer-display {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 48rpx;
  padding: 24rpx 32rpx;

  &__ring {
    position: relative;
    width: 320rpx;
    height: 320rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__ring-inner {
    position: absolute;
    top: 12rpx;
    left: 12rpx;
    right: 12rpx;
    bottom: 12rpx;
    border-radius: 50%;
    background: var(--c-bg);
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__time {
    font-family: var(--font-display);
    font-size: 120rpx;
    letter-spacing: 0.16em;
    color: var(--c-ink);
    line-height: 1;
  }

  &__controls {
    display: flex;
    flex-direction: row;
    gap: 24rpx;
    align-items: center;
  }

  &__btn {
    width: 96rpx;
    height: 96rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;

    &--accent {
      background: var(--c-accent);
    }

    &--surface {
      background: var(--c-surface);
    }
  }
}
</style>
