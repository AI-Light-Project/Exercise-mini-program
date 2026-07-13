<template>
  <view class="exercise-list">
    <fit-exercise-card
      v-for="(exercise, idx) in exercises"
      :key="exercise.id"
      :exercise="exercise"
      :show-index="showIndex"
      :index="idx"
      :show-remove="showRemove"
      :layout="layout"
      @tap="onItemTap"
      @remove="onItemRemove"
    />
  </view>
</template>

<script setup>
defineProps({
  exercises: {
    type: Array,
    default: () => []
  },
  showIndex: {
    type: Boolean,
    default: false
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

const emit = defineEmits(['itemTap', 'itemRemove'])

function onItemTap(exercise) {
  emit('itemTap', exercise)
}

function onItemRemove(id) {
  emit('itemRemove', id)
}
</script>

<style lang="scss" scoped>
.exercise-list {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}
</style>
