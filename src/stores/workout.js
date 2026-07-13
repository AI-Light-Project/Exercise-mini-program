import { ref, computed } from 'vue'
import { defineStore } from 'pinia'

export const useWorkoutStore = defineStore('workout', () => {
  // ========== State ==========
  const lang = ref('zh')
  const favorites = ref([])
  const workoutHistory = ref([])
  const workoutQueue = ref([])

  // ========== Persist Config ==========
  // pinia-plugin-uni-persist-next 已在 main.js 中全局配置
  // 此处声明 persist 以启用持久化，持久化所有 state
  const persist = {
    enabled: true
  }

  // ========== Computed ==========

  /**
   * 判断指定动作 ID 是否在收藏列表中
   * @param {number} id - 动作 ID
   * @returns {boolean}
   */
  function isFavorite(id) {
    return favorites.value.includes(id)
  }

  /**
   * 训练统计信息
   * - totalWorkouts: 总训练次数
   * - totalExercises: 总动作数（所有记录中 exercises.length 之和）
   * - streakDays: 连续训练天数（从最近一次记录往前计算，允许今天或昨天作为起点，遇到间断则中断）
   */
  const workoutStats = computed(() => {
    const totalWorkouts = workoutHistory.value.length
    const totalExercises = workoutHistory.value.reduce(
      (sum, record) => sum + (record.exercises ? record.exercises.length : 0),
      0
    )
    const streakDays = calcStreakDays()

    return {
      totalWorkouts,
      totalExercises,
      streakDays
    }
  })

  /**
   * 计算连续训练天数
   * 从最近一条记录开始往前遍历，允许今天或昨天作为起始日，
   * 遇到日期间断则停止计数
   * @returns {number}
   */
  function calcStreakDays() {
    if (workoutHistory.value.length === 0) return 0

    // 按日期降序排列（最新在前）
    const sortedRecords = [...workoutHistory.value].sort((a, b) => {
      return new Date(b.date) - new Date(a.date)
    })

    const today = new Date()
    today.setHours(0, 0, 0, 0)

    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    let streak = 0
    let expectedDate = null

    for (const record of sortedRecords) {
      const recordDate = new Date(record.date)
      recordDate.setHours(0, 0, 0, 0)

      if (expectedDate === null) {
        // 第一条记录：必须是今天或昨天
        if (recordDate.getTime() === today.getTime()) {
          expectedDate = today
        } else if (recordDate.getTime() === yesterday.getTime()) {
          expectedDate = yesterday
        } else {
          break
        }
        streak++
      } else {
        // 后续记录：必须与前一天的日期匹配
        const prevDay = new Date(expectedDate)
        prevDay.setDate(prevDay.getDate() - 1)

        if (recordDate.getTime() === prevDay.getTime()) {
          expectedDate = prevDay
          streak++
        } else {
          break
        }
      }
    }

    return streak
  }

  // ========== Methods ==========

  /**
   * 切换收藏状态：已收藏则移除，未收藏则添加
   * @param {number} id - 动作 ID
   */
  function toggleFavorite(id) {
    const index = favorites.value.indexOf(id)
    if (index === -1) {
      favorites.value.push(id)
    } else {
      favorites.value.splice(index, 1)
    }
  }

  /**
   * 保存一条训练记录，自动添加 _id 时间戳
   * 最多保留 200 条记录，超出时移除最旧的
   * @param {Object} record - 训练记录对象
   */
  function saveRecord(record) {
    const newRecord = {
      ...record,
      _id: Date.now()
    }
    workoutHistory.value.push(newRecord)

    // 限制最多 200 条记录
    if (workoutHistory.value.length > 200) {
      workoutHistory.value.shift()
    }
  }

  /**
   * 获取训练历史记录
   * @returns {Array} workoutHistory
   */
  function getWorkoutHistory() {
    return workoutHistory.value
  }

  /**
   * 替换整个训练队列
   * @param {Array} queue - 动作对象数组
   */
  function setQueue(queue) {
    workoutQueue.value = queue
  }

  /**
   * 添加动作到队列（通过 id 去重）
   * @param {Object} exercise - 动作对象
   */
  function addToQueue(exercise) {
    const exists = workoutQueue.value.some(item => item.id === exercise.id)
    if (!exists) {
      workoutQueue.value.push(exercise)
    }
  }

  /**
   * 从队列中移除指定动作
   * @param {number} id - 动作 ID
   */
  function removeFromQueue(id) {
    const index = workoutQueue.value.findIndex(item => item.id === id)
    if (index !== -1) {
      workoutQueue.value.splice(index, 1)
    }
  }

  /**
   * 获取当前训练队列
   * @returns {Array} workoutQueue
   */
  function getQueue() {
    return workoutQueue.value
  }

  /**
   * 清除所有数据：收藏、训练历史、队列，并重置语言为中文
   */
  function clearAll() {
    favorites.value = []
    workoutHistory.value = []
    workoutQueue.value = []
    lang.value = 'zh'
  }

  return {
    // State
    lang,
    favorites,
    workoutHistory,
    workoutQueue,
    // Persist
    persist,
    // Computed
    isFavorite,
    workoutStats,
    // Methods
    toggleFavorite,
    saveRecord,
    getWorkoutHistory,
    setQueue,
    addToQueue,
    removeFromQueue,
    getQueue,
    clearAll
  }
})
