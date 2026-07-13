<template>
  <view class="my-page">
    <!-- User section -->
    <view class="my-page__header">
      <text class="my-page__brand">GO FIT</text>
      <text class="my-page__subtitle">高飞健身</text>
    </view>

    <!-- Stats section -->
    <view class="my-page__stats">
      <fit-stat-block :value="stats.totalWorkouts" label="总训练" accent />
      <fit-stat-block :value="stats.totalExercises" label="总动作" />
      <fit-stat-block :value="stats.streakDays" label="连续天数" accent />
    </view>

    <!-- Menu list -->
    <view class="my-page__menu">
      <!-- 我的收藏 -->
      <view class="my-page__menu-item" @tap="goFavorites">
        <uni-icons type="heart" size="22" color="var(--c-accent)" />
        <text class="my-page__menu-label">我的收藏</text>
        <uni-icons type="right" size="16" color="var(--c-muted)" />
      </view>

      <!-- 训练记录 -->
      <view class="my-page__menu-item" @tap="goHistory">
        <uni-icons type="calendar" size="22" color="var(--c-accent)" />
        <text class="my-page__menu-label">训练记录</text>
        <uni-icons type="right" size="16" color="var(--c-muted)" />
      </view>

      <!-- 切换语言 -->
      <view class="my-page__menu-item" @tap="toggleLang">
        <uni-icons type="earth" size="22" color="var(--c-muted)" />
        <text class="my-page__menu-label">{{ lang === 'zh' ? '切换英文' : '切换中文' }}</text>
        <uni-icons type="right" size="16" color="var(--c-muted)" />
      </view>

      <!-- 清除数据 -->
      <view class="my-page__menu-item my-page__menu-item--last" @tap="clearData">
        <uni-icons type="trash" size="22" color="var(--c-danger)" />
        <text class="my-page__menu-label my-page__menu-label--danger">清除数据</text>
        <uni-icons type="right" size="16" color="var(--c-muted)" />
      </view>
    </view>

    <!-- Footer -->
    <text class="my-page__footer">GoFit v2.0</text>
  </view>
</template>

<script setup>
import { ref, computed } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useWorkoutStore } from '@/stores/workout'

const workoutStore = useWorkoutStore()

const stats = computed(() => workoutStore.workoutStats)
const lang = computed(() => workoutStore.lang)

function goFavorites() {
  uni.navigateTo({ url: '/pages/category/category?mode=favorites' })
}

function goHistory() {
  uni.navigateTo({ url: '/pages/category/category?mode=history' })
}

function toggleLang() {
  const newLang = workoutStore.lang === 'zh' ? 'en' : 'zh'
  workoutStore.lang = newLang
  uni.showToast({
    title: newLang === 'zh' ? '已切换中文' : 'Switched to English'
  })
}

function clearData() {
  uni.showModal({
    title: '确认清除',
    content: '将清除收藏、训练记录和队列数据，语言设置也会重置',
    success: (res) => {
      if (res.confirm) {
        workoutStore.clearAll()
        uni.showToast({ title: '已清除', icon: 'success' })
      }
    }
  })
}
</script>

<style lang="scss" scoped>
.my-page {
  min-height: 100vh;
  padding: var(--sp-xl);
  box-sizing: border-box;
  background: var(--c-bg);

  &__header {
    margin-top: var(--sp-2xl);
  }

  &__brand {
    display: block;
    font-family: var(--font-display);
    font-size: 64rpx;
    letter-spacing: 0.15em;
    color: var(--c-ink);
    line-height: 1;
  }

  &__subtitle {
    display: block;
    font-size: 26rpx;
    color: var(--c-muted);
    letter-spacing: 0.06em;
    margin-top: var(--sp-sm);
  }

  &__stats {
    display: flex;
    flex-direction: row;
    justify-content: center;
    margin-top: 64rpx;
  }

  &__menu {
    margin-top: var(--sp-2xl);
  }

  &__menu-item {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 20rpx;
    padding: 32rpx 0;
    border-bottom: 1rpx solid var(--c-surface);

    &--last {
      border-bottom: none;
    }
  }

  &__menu-label {
    flex: 1;
    font-size: 28rpx;
    color: var(--c-ink);
    letter-spacing: 0.04em;

    &--danger {
      color: var(--c-danger);
    }
  }

  &__footer {
    display: block;
    text-align: center;
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
    margin-top: 64rpx;
  }
}
</style>
