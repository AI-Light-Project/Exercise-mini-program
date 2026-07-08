// utils/storage.js - 本地存储管理

const STORAGE_KEYS = {
  FAVORITES: 'favorites',
  WORKOUT_HISTORY: 'workoutHistory',
  WORKOUT_QUEUE: 'workoutQueue',
  LANG: 'lang',
  PLAN_HISTORY: 'planHistory'
}

/**
 * 获取收藏列表
 * @returns {Array} 收藏的动作ID数组
 */
function getFavorites() {
  try {
    return wx.getStorageSync(STORAGE_KEYS.FAVORITES) || []
  } catch (e) {
    return []
  }
}

/**
 * 切换收藏状态
 * @param {number} id - 动作ID
 * @returns {boolean} 操作后的收藏状态（true=已收藏）
 */
function toggleFavorite(id) {
  const favorites = getFavorites()
  const index = favorites.indexOf(id)
  if (index > -1) {
    favorites.splice(index, 1)
    wx.setStorageSync(STORAGE_KEYS.FAVORITES, favorites)
    return false
  } else {
    favorites.push(id)
    wx.setStorageSync(STORAGE_KEYS.FAVORITES, favorites)
    return true
  }
}

/**
 * 检查是否已收藏
 * @param {number} id - 动作ID
 * @returns {boolean}
 */
function isFavorite(id) {
  const favorites = getFavorites()
  return favorites.indexOf(id) > -1
}

/**
 * 保存训练记录
 * @param {Object} record - 训练记录
 *   record = {
 *     date: '2024-01-01',
 *     exercises: [{ id, name, sets: 5 }],
 *     duration: 1800, // 秒
 *     mode: 'queue' | 'random' | 'bodyweight'
 *   }
 */
function saveWorkoutRecord(record) {
  try {
    const history = getWorkoutHistory()
    record._id = Date.now()
    history.unshift(record)
    // 最多保存200条
    if (history.length > 200) {
      history.splice(200)
    }
    wx.setStorageSync(STORAGE_KEYS.WORKOUT_HISTORY, history)
    return true
  } catch (e) {
    console.error('保存训练记录失败:', e)
    return false
  }
}

/**
 * 获取训练历史
 * @returns {Array}
 */
function getWorkoutHistory() {
  try {
    return wx.getStorageSync(STORAGE_KEYS.WORKOUT_HISTORY) || []
  } catch (e) {
    return []
  }
}

/**
 * 获取训练统计数据
 * @returns {Object} { totalWorkouts, streakDays, totalExercises }
 */
function getWorkoutStats() {
  const history = getWorkoutHistory()
  const totalWorkouts = history.length

  // 计算总动作数
  let totalExercises = 0
  history.forEach(record => {
    if (record.exercises) {
      totalExercises += record.exercises.length
    }
  })

  // 计算连续天数
  let streakDays = 0
  if (history.length > 0) {
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    let checkDate = new Date(today)
    // 找到今天或昨天的训练记录
    const latestRecord = history[0]
    const latestDate = new Date(latestRecord.date)
    latestDate.setHours(0, 0, 0, 0)
    const diffDays = Math.floor((today - latestDate) / (1000 * 60 * 60 * 24))
    if (diffDays > 1) {
      streakDays = 0
    } else {
      streakDays = 1
      checkDate = new Date(latestDate)
      // 向前遍历连续天数
      for (let i = 1; i < history.length; i++) {
        const prevDate = new Date(history[i].date)
        prevDate.setHours(0, 0, 0, 0)
        const diff = Math.floor((checkDate - prevDate) / (1000 * 60 * 60 * 24))
        if (diff === 1) {
          streakDays++
          checkDate = prevDate
        } else {
          break
        }
      }
    }
  }

  return {
    totalWorkouts,
    streakDays,
    totalExercises
  }
}

/**
 * 获取训练队列
 * @returns {Array}
 */
function getWorkoutQueue() {
  try {
    return wx.getStorageSync(STORAGE_KEYS.WORKOUT_QUEUE) || []
  } catch (e) {
    return []
  }
}

/**
 * 设置训练队列（覆盖）
 * @param {Array} queue
 */
function setWorkoutQueue(queue) {
  wx.setStorageSync(STORAGE_KEYS.WORKOUT_QUEUE, queue || [])
}

/**
 * 添加动作到训练队列
 * @param {Object} exercise - 动作对象（含 id, name, bodyPart, gif等）
 * @returns {boolean}
 */
function addToWorkoutQueue(exercise) {
  try {
    const queue = getWorkoutQueue()
    // 检查是否已存在
    const exists = queue.some(item => item.id === exercise.id)
    if (exists) {
      return false
    }
    queue.push({
      id: exercise.id,
      name: exercise.name,
      category: exercise.category || '',
      target: exercise.target || '',
      target_zh: exercise.target_zh || '',
      equipment: exercise.equipment || '',
      equipment_zh: exercise.equipment_zh || '',
      gifUrl: exercise.gifUrl || '',
      localGif: exercise.localGif || '',
      media_id: exercise.media_id || ''
    })
    wx.setStorageSync(STORAGE_KEYS.WORKOUT_QUEUE, queue)
    return true
  } catch (e) {
    console.error('添加到训练队列失败:', e)
    return false
  }
}

/**
 * 从训练队列移除动作
 * @param {number} id - 动作ID
 */
function removeFromWorkoutQueue(id) {
  try {
    const queue = getWorkoutQueue()
    const newQueue = queue.filter(item => item.id !== id)
    wx.setStorageSync(STORAGE_KEYS.WORKOUT_QUEUE, newQueue)
    return newQueue
  } catch (e) {
    return getWorkoutQueue()
  }
}

/**
 * 清除所有数据
 */
function clearAllData() {
  try {
    wx.removeStorageSync(STORAGE_KEYS.FAVORITES)
    wx.removeStorageSync(STORAGE_KEYS.WORKOUT_HISTORY)
    wx.removeStorageSync(STORAGE_KEYS.WORKOUT_QUEUE)
    wx.removeStorageSync(STORAGE_KEYS.LANG)
    return true
  } catch (e) {
    return false
  }
}

/**
 * 保存计划到历史记录
 */
function savePlanHistory(plan) {
  try {
    var history = getPlanHistory()
    history.unshift({
      id: plan.id,
      createdAt: plan.createdAt,
      config: plan.config,
      exerciseCount: plan.warmup.length + plan.main.length + plan.cooldown.length,
      estimatedDuration: plan.estimatedDuration
    })
    if (history.length > 50) history = history.slice(0, 50)
    wx.setStorageSync(STORAGE_KEYS.PLAN_HISTORY, history)
    return true
  } catch (e) {
    return false
  }
}

/**
 * 获取计划历史
 */
function getPlanHistory() {
  try {
    return wx.getStorageSync(STORAGE_KEYS.PLAN_HISTORY) || []
  } catch (e) {
    return []
  }
}

module.exports = {
  getFavorites,
  toggleFavorite,
  isFavorite,
  saveWorkoutRecord,
  getWorkoutHistory,
  getWorkoutStats,
  getWorkoutQueue,
  setWorkoutQueue,
  addToWorkoutQueue,
  removeFromWorkoutQueue,
  clearAllData,
  savePlanHistory,
  getPlanHistory
}