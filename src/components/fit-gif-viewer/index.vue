<template>
  <view :class="['gif-viewer', `gif-viewer--${size}`]">
    <!-- Loading state -->
    <view v-if="!loaded && !error" class="gif-viewer__skeleton">
      <view class="gif-viewer__shimmer" />
    </view>

    <!-- Loaded image -->
    <image
      v-show="loaded && !error"
      :src="cdnUrl"
      mode="aspectFit"
      class="gif-viewer__image"
      @load="onLoad"
      @error="onError"
    />

    <!-- Error state -->
    <view v-if="error" class="gif-viewer__error">
      <uni-icons type="image" size="40" color="var(--c-muted)" />
      <text class="gif-viewer__error-text">加载失败</text>
    </view>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  mediaId: {
    type: String,
    default: ''
  },
  size: {
    type: String,
    default: 'large',
    validator(val) {
      return ['large', 'medium', 'small'].includes(val)
    }
  }
})

const loaded = ref(false)
const error = ref(false)

const cdnUrl = computed(() => {
  return `https://static.exercisedb.dev/media/${props.mediaId}.gif`
})

function onLoad() {
  loaded.value = true
}

function onError() {
  error.value = true
  loaded.value = false
}
</script>

<style lang="scss" scoped>
.gif-viewer {
  position: relative;
  background: var(--c-surface);
  border-radius: var(--r-lg);
  overflow: hidden;

  &--large {
    width: 100%;
    padding-bottom: 100%;
  }

  &--medium {
    width: 320rpx;
    padding-bottom: 320rpx;
  }

  &--small {
    width: 128rpx;
    padding-bottom: 128rpx;
  }

  &__skeleton,
  &__image,
  &__error {
    position: absolute;
    top: 0;
    left: 0;
    width: 100%;
    height: 100%;
  }

  &__image {
    display: block;
  }

  &__skeleton {
    background: var(--c-surface);
    overflow: hidden;
  }

  &__shimmer {
    width: 100%;
    height: 100%;
    background: linear-gradient(
      110deg,
      var(--c-surface) 8%,
      var(--c-bg) 18%,
      var(--c-surface) 33%
    );
    background-size: 200% 100%;
    animation: shimmer 1.5s linear infinite;
  }

  &__error {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
  }

  &__error-text {
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
  }
}

@keyframes shimmer {
  to {
    background-position: -200% 0;
  }
}
</style>
