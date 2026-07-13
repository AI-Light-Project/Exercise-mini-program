<template>
  <view :class="['tag-chip', `tag-chip--${type}`]">
    {{ text }}
  </view>
</template>

<script setup>
defineProps({
  text: {
    type: String,
    default: ''
  },
  type: {
    type: String,
    default: 'default',
    validator(val) {
      return ['default', 'target', 'equipment', 'bodypart', 'sets'].includes(val)
    }
  }
})
</script>

<style lang="scss" scoped>
.tag-chip {
  display: inline-flex;
  align-items: center;
  border-radius: 8rpx;
  padding: 4rpx 16rpx;
  font-size: 22rpx;
  letter-spacing: 0.04em;
  line-height: 1.4;

  &--default {
    background: $c-surface;
    color: $c-ink;
  }

  &--target {
    color: $c-accent;
    background: transparent;
  }

  &--equipment {
    background: $c-surface;
    color: $c-ink;
  }

  &--bodypart {
    background: $c-surface;
    color: $c-muted;
  }

  &--sets {
    background: $c-surface;
    color: $c-accent;
  }
}
</style>
