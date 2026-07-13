<template>
  <view class="home">
    <!-- Custom header: status bar + greeting -->
    <view class="home__header" :style="{ paddingTop: statusBarHeight + 'px' }">
      <view class="home__header-inner">
        <view class="home__greeting">
          <text class="home__brand">GO FIT</text>
        </view>
        <view class="home__date">
          <text class="home__date-text">{{ todayStr }}</text>
        </view>
      </view>
    </view>

    <!-- Search bar -->
    <view class="home__search" hover-class="home__search--active" @tap="goSearch">
      <uni-icons type="search" size="18" color="var(--c-muted)" />
      <text class="home__search-placeholder">搜索动作...</text>
    </view>

    <!-- Category grid -->
    <view class="home__categories">
      <view
        v-for="(cat, idx) in categoryList"
        :key="cat.key"
        class="home__cat-card"
        :class="{
          'home__cat-card--featured': idx === 0,
          'home__cat-card--tilt-left': idx > 0 && idx % 2 === 1,
          'home__cat-card--tilt-right': idx > 0 && idx % 2 === 0
        }"
        hover-class="home__cat-card--active"
        @tap="goCategory(cat.key)"
      >
        <uni-icons :type="cat.icon" size="28" color="var(--c-accent)" />
        <text class="home__cat-name">{{ cat.name }}</text>
        <text class="home__cat-count">{{ cat.count }} 个动作</text>
      </view>
    </view>

    <!-- Recommended exercises -->
    <view class="home__recommend">
      <view class="home__section-title">
        <view class="home__section-line" />
        <text class="home__section-title-text">推荐动作</text>
      </view>
      <view class="home__recommend-list">
        <fit-exercise-card
          v-for="ex in recommendExercises"
          :key="ex.id"
          :exercise="ex"
          layout="vertical"
          @tap="goDetail(ex.id, ex.category)"
        />
      </view>
    </view>

    <!-- Quick start buttons -->
    <view class="home__quick">
      <view
        class="home__quick-btn home__quick-btn--primary"
        hover-class="home__quick-btn--active"
        @tap="goPlan"
      >
        <uni-icons type="compose" size="20" color="var(--c-accent)" />
        <text class="home__quick-btn-text home__quick-btn-text--accent">生成计划</text>
      </view>
      <view
        class="home__quick-btn"
        hover-class="home__quick-btn--active"
        @tap="goRandomWorkout"
      >
        <uni-icons type="shuffle" size="20" color="var(--c-ink)" />
        <text class="home__quick-btn-text">随机训练</text>
      </view>
      <view
        class="home__quick-btn"
        hover-class="home__quick-btn--active"
        @tap="goBodyweight"
      >
        <uni-icons type="person" size="20" color="var(--c-ink)" />
        <text class="home__quick-btn-text">自重训练</text>
      </view>
    </view>

    <view class="home__bottom-safe" />
  </view>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { onShow } from '@dcloudio/uni-app'
import { useExerciseStore } from '@/stores/exercise'
import { useWorkoutStore } from '@/stores/workout'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()

const statusBarHeight = ref(0)
const categoryList = ref([])
const recommendExercises = ref([])

const todayStr = computed(() => {
  return getTodayStr()
})

onMounted(() => {
  const sys = uni.getSystemInfoSync()
  statusBarHeight.value = sys.statusBarHeight || 0
  categoryList.value = exerciseStore.getCategoryList()

  // Pick random exercises for recommendation
  const allKeys = exerciseStore.getAllKeys()
  if (allKeys.length > 0) {
    const randomKey = allKeys[Math.floor(Math.random() * allKeys.length)]
    const all = exerciseStore.loadByCategory(randomKey)
    const shuffled = [...all].sort(() => Math.random() - 0.5)
    recommendExercises.value = shuffled.slice(0, 3).map(ex => ({
      id: ex.id,
      name: ex.name,
      target_zh: exerciseStore.formatTarget(ex.target, workoutStore.lang),
      equipment_zh: exerciseStore.formatEquipment(ex.equipment, workoutStore.lang),
      category: ex.category || randomKey,
      media_id: ex.media_id
    }))
  }
})

function getTodayStr() {
  const d = new Date()
  const weekDays = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六']
  const month = d.getMonth() + 1
  const day = d.getDate()
  const weekDay = weekDays[d.getDay()]
  return `${month}月${day}日 ${weekDay}`
}

function goCategory(key) {
  uni.navigateTo({ url: '/pages/category/category?category=' + key })
}

function goSearch() {
  uni.navigateTo({ url: '/pages/category/category?mode=search' })
}

function goDetail(id, cat) {
  uni.navigateTo({ url: '/pages/detail/detail?id=' + id + '&category=' + cat })
}

function goPlan() {
  uni.navigateTo({ url: '/pages/plan-generator/plan-generator' })
}

function goRandomWorkout() {
  uni.switchTab({ url: '/pages/workout/workout' })
}

function goBodyweight() {
  uni.switchTab({ url: '/pages/workout/workout' })
}
</script>

<style lang="scss" scoped>
.home {
  min-height: 100vh;
  background: linear-gradient(160deg, var(--c-bg) 0%, #0D0D18 100%);
  padding: 0 var(--sp-xl);
  box-sizing: border-box;

  // ========== Custom Header ==========
  &__header {
    position: relative;
    z-index: 10;
  }

  &__header-inner {
    display: flex;
    flex-direction: row;
    align-items: flex-end;
    justify-content: space-between;
    padding-top: 20rpx;
    padding-bottom: 24rpx;
  }

  &__greeting {
    flex-shrink: 0;
  }

  &__brand {
    font-family: var(--font-display);
    font-size: 80rpx;
    letter-spacing: 0.15em;
    text-transform: uppercase;
    color: var(--c-ink);
    line-height: 1;
  }

  &__date {
    flex-shrink: 0;
    padding-bottom: 12rpx;
    padding-right: 8rpx;
  }

  &__date-text {
    font-family: var(--font-body);
    font-size: 24rpx;
    color: var(--c-muted);
    letter-spacing: 0.04em;
  }

  // ========== Search Bar ==========
  &__search {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16rpx;
    background: var(--c-surface);
    border-radius: var(--r-lg);
    padding: 20rpx 32rpx;
    margin-top: var(--sp-md);
    transition: background-color 0.2s ease;

    &--active {
      background: var(--c-surface-hover);
    }
  }

  &__search-placeholder {
    font-family: var(--font-body);
    font-size: 26rpx;
    color: var(--c-muted);
  }

  // ========== Category Grid ==========
  &__categories {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 20rpx;
    margin-top: var(--sp-lg);
  }

  &__cat-card {
    background: var(--c-surface);
    border-radius: var(--r-lg);
    padding: 32rpx;
    display: flex;
    flex-direction: column;
    gap: 12rpx;
    transition: background-color 0.2s ease, transform 0.2s ease;

    &--featured {
      grid-column: span 2;
      height: 200rpx;
      margin-top: -16rpx;
      flex-direction: row;
      align-items: center;
      gap: 32rpx;
    }

    &--tilt-left {
      transform: rotate(-0.5deg);
    }

    &--tilt-right {
      transform: rotate(0.5deg);
    }

    &--active {
      background: var(--c-surface-hover);
    }
  }

  &__cat-name {
    font-family: var(--font-display);
    font-size: 28rpx;
    letter-spacing: 0.06em;
    color: var(--c-ink);
  }

  &__cat-count {
    font-family: var(--font-body);
    font-size: 22rpx;
    color: var(--c-muted);
  }

  // ========== Recommended Exercises ==========
  &__recommend {
    margin-top: var(--sp-2xl);
  }

  &__section-title {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 20rpx;
    margin-bottom: var(--sp-lg);
    position: relative;
  }

  &__section-line {
    width: 48rpx;
    height: 4rpx;
    background: var(--c-accent);
    transform: rotate(-3deg);
    flex-shrink: 0;
  }

  &__section-title-text {
    font-family: var(--font-display);
    font-size: 40rpx;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--c-ink);
  }

  &__recommend-list {
    display: flex;
    flex-direction: column;
    gap: 20rpx;
  }

  // ========== Quick Start Buttons ==========
  &__quick {
    display: flex;
    flex-direction: row;
    gap: 20rpx;
    margin-top: var(--sp-2xl);
  }

  &__quick-btn {
    background: var(--c-surface);
    border-radius: var(--r-lg);
    padding: 24rpx 20rpx;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 12rpx;
    flex: 1;
    transition: background-color 0.2s ease;

    &--primary {
      flex: 1.5;
      border: 2rpx solid var(--c-accent);
    }

    &--active {
      background: var(--c-surface-hover);
    }
  }

  &__quick-btn-text {
    font-family: var(--font-body);
    font-size: 24rpx;
    color: var(--c-ink);
    letter-spacing: 0.04em;

    &--accent {
      color: var(--c-accent);
    }
  }

  // ========== Bottom Safe Area ==========
  &__bottom-safe {
    height: calc(var(--sp-2xl) + constant(safe-area-inset-bottom));
    height: calc(var(--sp-2xl) + env(safe-area-inset-bottom));
  }
}
</style>
