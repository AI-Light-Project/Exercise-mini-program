<template>
  <view class="stat-block">
    <text :class="['stat-block__value', { 'stat-block__value--accent': accent }]">
      {{ value }}
    </text>
    <text class="stat-block__label">{{ label }}</text>
  </view>
</template>

<script setup>
defineProps({
  value: {
    type: [String, Number],
    default: ''
  },
  label: {
    type: String,
    default: ''
  },
  accent: {
    type: Boolean,
    default: false
  }
})
</script>

<style lang="scss" scoped>
.stat-block {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 24rpx 32rpx;
  text-align: center;

  &__value {
    font-family: var(--font-display);
    font-size: 72rpx;
    letter-spacing: 0.08em;
    color: var(--c-ink);
    line-height: 1;

    &--accent {
      color: var(--c-accent);
    }
  }

  &__label {
    font-size: 24rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
    line-height: 1.4;
  }
}
</style>
