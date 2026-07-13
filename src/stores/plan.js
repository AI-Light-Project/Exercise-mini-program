import { ref } from 'vue'
import { defineStore } from 'pinia'
import { useExerciseStore } from './exercise'
import {
  generatePlan as engineGenerate,
  replaceExercise as engineReplace
} from '@/utils/plan-engine'

/**
 * 训练计划 Pinia Store
 *
 * - 持久化仅 planHistory（最多 50 条）
 * - 核心生成逻辑委托给 plan-engine.js 纯函数模块
 */
export const usePlanStore = defineStore('plan', () => {
  // ========== State ==========
  const planHistory = ref([])
  const currentPlan = ref(null)

  // ========== Persist（仅持久化 planHistory） ==========
  const persist = {
    enabled: true,
    strategies: [
      {
        paths: ['planHistory']
      }
    ]
  }

  // ========== 内部辅助 ==========

  /**
   * 从 exercise store 加载所有分类数据，扁平化为一个数组
   * @returns {Array} 全部动作对象数组
   */
  function getAllExercises() {
    const exerciseStore = useExerciseStore()
    const categories = exerciseStore.getAllKeys()
    const all = []
    for (const cat of categories) {
      const list = exerciseStore.loadByCategory(cat)
      if (list && list.length) {
        all.push(...list)
      }
    }
    return all
  }

  // ========== Methods ==========

  /**
   * 生成训练计划
   * @param {Object} config - { goal, duration, equipment, lang }
   * @returns {Object|null} 训练计划对象
   */
  function generate(config) {
    const allExercises = getAllExercises()
    return engineGenerate(config, allExercises)
  }

  /**
   * 替换计划中的一个动作
   * @param {Object} plan - 当前训练计划
   * @param {number} sectionIdx - 阶段索引: 0=warmup, 1=main, 2=cooldown
   * @param {number} exIdx - 动作在阶段中的索引
   * @param {string} equipment - 器材过滤条件
   * @returns {Object} 新的计划对象
   */
  function replace(plan, sectionIdx, exIdx, equipment) {
    const allExercises = getAllExercises()
    return engineReplace(plan, sectionIdx, exIdx, allExercises, equipment)
  }

  /**
   * 保存计划到历史记录
   * 自动添加 _id 字段，最多保留 50 条（超出移除最旧的）
   * @param {Object} plan - 训练计划对象
   */
  function saveHistory(plan) {
    const record = {
      ...plan,
      _id: Date.now()
    }
    planHistory.value.push(record)

    // 限制最多 50 条
    if (planHistory.value.length > 50) {
      planHistory.value.shift()
    }
  }

  /**
   * 获取计划历史记录
   * @returns {Array} planHistory 数组
   */
  function getHistory() {
    return planHistory.value
  }

  return {
    // State
    planHistory,
    currentPlan,
    // Persist
    persist,
    // Methods
    generate,
    replace,
    saveHistory,
    getHistory
  }
})