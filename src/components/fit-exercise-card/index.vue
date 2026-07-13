<template>
  <!-- Horizontal layout -->
  <view
    v-if="layout === 'horizontal'"
    class="exercise-card exercise-card--horizontal"
    hover-class="exercise-card--active"
    @tap="onTap"
  >
    <!-- Index number -->
    <view v-if="showIndex" class="exercise-card__index">
      <text class="exercise-card__index-num">{{ index + 1 }}</text>
    </view>

    <!-- GIF Thumbnail -->
    <view class="exercise-card__thumb">
      <fit-gif-viewer :media-id="exercise.media_id" size="small" />
    </view>

    <!-- Info -->
    <view class="exercise-card__info">
      <text class="exercise-card__name">{{ exercise.name }}</text>
      <view class="exercise-card__tags">
        <fit-tag-chip :text="exercise.target_zh" type="target" />
        <fit-tag-chip :text="exercise.equipment_zh" type="equipment" />
      </view>
    </view>

    <!-- Remove button -->
    <view v-if="showRemove" class="exercise-card__remove" @tap.stop="onRemove">
      <uni-icons type="close" size="16" color="var(--c-muted)" />
    </view>
  </view>

  <!-- Vertical layout -->
  <view
    v-else
    class="exercise-card exercise-card--vertical"
    hover-class="exercise-card--active"
    @tap="onTap"
  >
    <!-- GIF Thumbnail full width -->
    <view class="exercise-card__thumb-v">
      <fit-gif-viewer :media-id="exercise.media_id" size="large" />
    </view>

    <!-- Info -->
    <view class="exercise-card__info-v">
      <text class="exercise-card__name">{{ exercise.name }}</text>
      <view class="exercise-card__tags">
        <fit-tag-chip :text="exercise.target_zh" type="target" />
        <fit-tag-chip :text="exercise.equipment_zh" type="equipment" />
      </view>
    </view>

    <!-- Remove button -->
    <view v-if="showRemove" class="exercise-card__remove-v" @tap.stop="onRemove">
      <uni-icons type="close" size="16" color="var(--c-muted)" />
    </view>
  </view>
</template>

<script setup>
const props = defineProps({
  exercise: {
    type: Object,
    required: true
  },
  showIndex: {
    type: Boolean,
    default: false
  },
  index: {
    type: Number,
    default: 0
  },
  showRemove: {
    type: Boolean,
    default: false
  },
  layout: {
    type: String,
    default: 'horizontal',
    validator(val) {
      return ['horizontal', 'vertical'].includes(val)
    }
  }
})

const emit = defineEmits(['tap', 'remove'])

function onTap() {
  emit('tap', props.exercise)
}

function onRemove() {
  emit('remove', props.exercise.id)
}
</script>

<style lang="scss" scoped>
.exercise-card {
  background: var(--c-surface);
  border-radius: var(--r-lg);
  transition: background-color 0.2s ease;

  &--horizontal {
    display: flex;
    flex-direction: row;
    align-items: flex-start;
    padding: 24rpx 32rpx;
    gap: 24rpx;
  }

  &--vertical {
    display: flex;
    flex-direction: column;
    padding: 24rpx 32rpx;
    gap: 20rpx;
    position: relative;
  }

  &--active {
    background: var(--c-surface-hover);
  }

  &__index {
    display: flex;
    align-items: center;
    min-width: 40rpx;
    padding-top: 8rpx;
  }

  &__index-num {
    font-family: var(--font-display);
    font-size: 28rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
  }

  &__thumb {
    flex-shrink: 0;
    margin-top: -8rpx;
  }

  &__thumb-v {
    flex-shrink: 0;
  }

  &__info {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    min-width: 0;
  }

  &__info-v {
    display: flex;
    flex-direction: column;
    gap: 12rpx;
  }

  &__name {
    font-family: var(--font-display);
    font-size: 30rpx;
    letter-spacing: 0.06em;
    color: var(--c-ink);
    line-height: 1.3;
    word-break: break-word;
  }

  &__tags {
    display: flex;
    flex-direction: row;
    gap: 12rpx;
    flex-wrap: wrap;
  }

  &__remove {
    flex-shrink: 0;
    padding: 8rpx;
    margin-top: -4rpx;
  }

  &__remove-v {
    position: absolute;
    top: 32rpx;
    right: 32rpx;
    padding: 8rpx;
  }
}
</style>
