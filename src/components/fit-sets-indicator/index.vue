<template>
  <view class="sets-indicator">
    <view
      v-for="i in total"
      :key="i"
      :class="[
        'sets-indicator__dot',
        {
          'sets-indicator__dot--completed': i - 1 < current,
          'sets-indicator__dot--current': i - 1 === current,
          'sets-indicator__dot--future': i - 1 > current
        }
      ]"
      @tap="onSetTap(i - 1)"
    >
      <text class="sets-indicator__num">{{ i }}</text>
    </view>
  </view>
</template>

<script setup>
defineProps({
  total: {
    type: Number,
    default: 3
  },
  current: {
    type: Number,
    default: 0
  }
})

const emit = defineEmits(['setTap'])

function onSetTap(index) {
  emit('setTap', index)
}
</script>

<style lang="scss" scoped>
.sets-indicator {
  display: flex;
  flex-direction: row;
  gap: 20rpx;
  align-items: center;

  &__dot {
    width: 64rpx;
    height: 64rpx;
    border-radius: 50%;
    display: flex;
    align-items: center;
    justify-content: center;
    transition: all 0.25s ease;

    &--completed {
      background: var(--c-accent);
      border: 4rpx solid var(--c-accent);

      .sets-indicator__num {
        color: var(--c-bg);
      }
    }

    &--current {
      border: 4rpx solid var(--c-accent);
      background: transparent;
      transform: scale(1.1);

      .sets-indicator__num {
        color: var(--c-accent);
      }
    }

    &--future {
      border: 4rpx solid var(--c-muted);
      background: transparent;
      opacity: 0.45;

      .sets-indicator__num {
        color: var(--c-muted);
      }
    }
  }

  &__num {
    font-family: var(--font-display);
    font-size: 24rpx;
    letter-spacing: 0.04em;
    line-height: 1;
  }
}
</style>
