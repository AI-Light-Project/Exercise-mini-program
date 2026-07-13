<template>
  <view class="category">
    <!-- Page header -->
    <view class="category__header">
      <view class="category__header-left" @tap="goBack">
        <uni-icons type="left" size="22" color="var(--c-ink)" />
      </view>
      <text class="category__title">{{ pageTitle }}</text>
      <view v-if="mode === 'category'" class="category__header-right">
        <text class="category__count">{{ exerciseList.length }} 个动作</text>
      </view>
      <view v-else class="category__header-right" />
    </view>

    <!-- Search input (when mode=search) -->
    <view v-if="mode === 'search'" class="category__search-wrap">
      <view class="category__search">
        <uni-icons type="search" size="18" color="var(--c-muted)" />
        <input
          class="category__search-input"
          type="text"
          placeholder="输入动作名称、肌群或器材..."
          placeholder-class="category__search-ph"
          :value="searchQuery"
          :focus="searchFocus"
          confirm-type="search"
          @input="onInputSearch"
          @confirm="doSearch"
        />
        <view
          v-if="searchQuery"
          class="category__search-clear"
          @tap="clearSearch"
        >
          <uni-icons type="clear" size="16" color="var(--c-muted)" />
        </view>
      </view>
    </view>

    <!-- Exercise list -->
    <view v-if="exerciseList.length > 0" class="category__list">
      <fit-exercise-list
        :exercises="exerciseList"
        layout="horizontal"
        @item-tap="goDetail"
      />
    </view>

    <!-- Empty state -->
    <view v-else class="category__empty">
      <uni-icons type="search" size="48" color="var(--c-muted)" />
      <text class="category__empty-text">未找到动作</text>
      <text v-if="mode === 'favorites'" class="category__empty-hint">收藏的动作将显示在这里</text>
      <text v-else-if="mode === 'search'" class="category__empty-hint">试试其他关键词</text>
    </view>

    <!-- Bottom safe area -->
    <view class="category__bottom-safe" />
  </view>
</template>

<script setup>
import { ref, watch } from 'vue'
import { onLoad } from '@dcloudio/uni-app'
import { useExerciseStore } from '@/stores/exercise'
import { useWorkoutStore } from '@/stores/workout'

const exerciseStore = useExerciseStore()
const workoutStore = useWorkoutStore()

const mode = ref('')
const searchQuery = ref('')
const searchFocus = ref(false)
const exerciseList = ref([])
const pageTitle = ref('')
let searchTimer = null

onLoad((options) => {
  if (options.mode === 'search') {
    mode.value = 'search'
    pageTitle.value = '搜索'
    searchFocus.value = true
  } else if (options.mode === 'favorites' || options.filter === 'favorites') {
    mode.value = 'favorites'
    pageTitle.value = '我的收藏'
    loadFavorites()
  } else if (options.category) {
    mode.value = 'category'
    pageTitle.value = exerciseStore.getCategoryZh(options.category)
    loadCategory(options.category)
  }
})

function loadCategory(cat) {
  const raw = exerciseStore.loadByCategory(cat)
  exerciseList.value = formatExercises(raw, cat)
}

function loadFavorites() {
  const allKeys = exerciseStore.getAllKeys()
  let all = []
  allKeys.forEach(key => {
    const exercises = exerciseStore.loadByCategory(key)
    exercises.forEach(ex => {
      if (workoutStore.isFavorite(ex.id)) {
        all.push(formatExercise(ex, key))
      }
    })
  })
  exerciseList.value = all
}

function doSearch() {
  if (!searchQuery.value.trim()) {
    exerciseList.value = []
    return
  }
  const q = searchQuery.value.toLowerCase()
  const allKeys = exerciseStore.getAllKeys()
  let results = []
  allKeys.forEach(key => {
    const exercises = exerciseStore.loadByCategory(key)
    exercises.forEach(ex => {
      const name = (ex.name || '').toLowerCase()
      const target = (ex.target || '').toLowerCase()
      const equipment = (ex.equipment || '').toLowerCase()
      const category = (ex.category || '').toLowerCase()
      const targetZh = exerciseStore.formatTarget(ex.target, 'zh') || ''
      const eqZh = exerciseStore.formatEquipment(ex.equipment, 'zh') || ''
      if (
        name.includes(q) ||
        target.includes(q) ||
        equipment.includes(q) ||
        category.includes(q) ||
        targetZh.includes(q) ||
        eqZh.includes(q)
      ) {
        results.push(formatExercise(ex, key))
      }
    })
  })
  exerciseList.value = results
}

function formatExercises(list, cat) {
  return list.map(ex => formatExercise(ex, cat))
}

function formatExercise(ex, cat) {
  return {
    id: ex.id,
    name: ex.name,
    target_zh: exerciseStore.formatTarget(ex.target, workoutStore.lang),
    equipment_zh: exerciseStore.formatEquipment(ex.equipment, workoutStore.lang),
    category: ex.category || cat,
    media_id: ex.media_id
  }
}

function onInputSearch(e) {
  searchQuery.value = e.detail.value
  // Debounce search 300ms
  if (searchTimer) {
    clearTimeout(searchTimer)
  }
  searchTimer = setTimeout(() => {
    doSearch()
  }, 300)
}

function clearSearch() {
  searchQuery.value = ''
  exerciseList.value = []
}

function goDetail(exercise) {
  uni.navigateTo({
    url: '/pages/detail/detail?id=' + exercise.id + '&category=' + exercise.category
  })
}

function goBack() {
  uni.navigateBack({ delta: 1 })
}
</script>

<style lang="scss" scoped>
.category {
  min-height: 100vh;
  background: var(--c-bg);
  padding: 0 var(--sp-xl);
  box-sizing: border-box;

  // ========== Header ==========
  &__header {
    display: flex;
    flex-direction: row;
    align-items: center;
    justify-content: space-between;
    padding-top: var(--sp-lg);
    padding-bottom: var(--sp-md);
  }

  &__header-left {
    flex-shrink: 0;
    width: 60rpx;
    height: 60rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  &__header-right {
    flex-shrink: 0;
    min-width: 60rpx;
    display: flex;
    align-items: center;
    justify-content: flex-end;
  }

  &__title {
    font-family: var(--font-display);
    font-size: 44rpx;
    letter-spacing: 0.12em;
    text-transform: uppercase;
    color: var(--c-ink);
    flex: 1;
    text-align: center;
  }

  &__count {
    font-family: var(--font-body);
    font-size: 22rpx;
    color: var(--c-muted);
    letter-spacing: 0.02em;
  }

  // ========== Search ==========
  &__search-wrap {
    margin-bottom: var(--sp-lg);
  }

  &__search {
    display: flex;
    flex-direction: row;
    align-items: center;
    gap: 16rpx;
    background: var(--c-surface);
    border-radius: var(--r-lg);
    padding: 20rpx 32rpx;
  }

  &__search-input {
    flex: 1;
    font-family: var(--font-body);
    font-size: 28rpx;
    color: var(--c-ink);
    line-height: 1.4;
  }

  &__search-ph {
    color: var(--c-muted);
    font-size: 26rpx;
  }

  &__search-clear {
    flex-shrink: 0;
    width: 40rpx;
    height: 40rpx;
    display: flex;
    align-items: center;
    justify-content: center;
  }

  // ========== Exercise List ==========
  &__list {
    margin-top: var(--sp-sm);
  }

  // ========== Empty State ==========
  &__empty {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding-top: 200rpx;
    gap: var(--sp-md);
  }

  &__empty-text {
    font-family: var(--font-display);
    font-size: 32rpx;
    letter-spacing: 0.08em;
    color: var(--c-muted);
    margin-top: var(--sp-md);
  }

  &__empty-hint {
    font-family: var(--font-body);
    font-size: 24rpx;
    color: var(--c-muted);
    opacity: 0.6;
  }

  // ========== Bottom Safe Area ==========
  &__bottom-safe {
    height: calc(var(--sp-2xl) + constant(safe-area-inset-bottom));
    height: calc(var(--sp-2xl) + env(safe-area-inset-bottom));
  }
}
</style>
