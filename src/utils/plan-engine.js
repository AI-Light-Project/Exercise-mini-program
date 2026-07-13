/**
 * plan-engine.js — 训练计划生成引擎（纯函数模块，无 Vue/Pinia 依赖）
 *
 * 所有函数均为纯函数，输入 → 输出，无副作用。
 * allExercises 由调用方提供（通常来自 exercise store 的扁平化数据）。
 * 每条 exercise 对象需包含: id, name, category, equipment, target, secondary_muscles 等。
 */

// ==================== 常量映射 ====================

/**
 * 训练目标 → 部位优先级映射
 * primary: 主要训练部位，secondary: 辅助训练部位
 */
export const goalMap = {
  fullbody: {
    name: { zh: '全身激活', en: 'Full Body' },
    primary: ['chest', 'back', 'upper legs'],
    secondary: ['waist', 'shoulders', 'upper arms']
  },
  upper: {
    name: { zh: '上肢力量', en: 'Upper Body' },
    primary: ['chest', 'back', 'shoulders', 'upper arms'],
    secondary: ['waist', 'lower arms']
  },
  lower: {
    name: { zh: '下肢力量', en: 'Lower Body' },
    primary: ['upper legs', 'lower legs'],
    secondary: ['waist', 'cardio']
  },
  core: {
    name: { zh: '核心强化', en: 'Core' },
    primary: ['waist'],
    secondary: ['upper legs']
  },
  cardio: {
    name: { zh: '减脂燃脂', en: 'Fat Burn' },
    primary: ['cardio', 'upper legs', 'waist'],
    secondary: ['upper arms', 'shoulders']
  },
  chest: {
    name: { zh: '胸肌专项', en: 'Chest Focus' },
    primary: ['chest'],
    secondary: ['shoulders', 'upper arms']
  },
  back: {
    name: { zh: '背部专项', en: 'Back Focus' },
    primary: ['back'],
    secondary: ['upper arms', 'shoulders']
  },
  shoulders: {
    name: { zh: '肩部专项', en: 'Shoulder Focus' },
    primary: ['shoulders'],
    secondary: ['upper arms', 'chest']
  }
}

/**
 * 时长（分钟）→ 各阶段动作数量分配
 */
export const durationMap = {
  15: { warmup: 1, main: 3, cooldown: 1 },
  20: { warmup: 1, main: 4, cooldown: 1 },
  30: { warmup: 1, main: 6, cooldown: 1 },
  45: { warmup: 2, main: 8, cooldown: 2 },
  60: { warmup: 2, main: 10, cooldown: 2 }
}

// ==================== 内部辅助函数（同时导出以供测试） ====================

/**
 * 判断是否为复合动作（涉及多个辅助肌群）
 * @param {Object} exercise - 动作对象
 * @returns {boolean}
 */
export function isCompound(exercise) {
  const secondary = exercise.secondary_muscles
  return Array.isArray(secondary) && secondary.length >= 2
}

/**
 * 判断是否适合作为热身动作
 * 匹配名称中的 warmup / warm up 关键词
 * @param {Object} exercise - 动作对象
 * @returns {boolean}
 */
export function isWarmupExercise(exercise) {
  const name = (exercise.name || '').toLowerCase()
  return name.includes('warmup') || name.includes('warm up')
}

/**
 * 判断是否适合作为拉伸/放松动作
 * 匹配名称中的 stretch / cool down / cooldown 关键词
 * @param {Object} exercise - 动作对象
 * @returns {boolean}
 */
export function isCooldownExercise(exercise) {
  const name = (exercise.name || '').toLowerCase()
  return (
    name.includes('stretch') ||
    name.includes('cool down') ||
    name.includes('cooldown')
  )
}

/**
 * 从数组中随机选取 count 个不重复元素
 * @param {Array} arr - 源数组
 * @param {number} count - 选取数量
 * @returns {Array} 随机选取的元素数组
 */
export function pickRandom(arr, count) {
  const copy = arr.slice()
  const result = []
  for (let i = 0; i < count && copy.length > 0; i++) {
    const idx = Math.floor(Math.random() * copy.length)
    result.push(copy[idx])
    copy.splice(idx, 1)
  }
  return result
}

/**
 * 根据器材条件过滤动作列表
 * @param {Array} exercises - 动作数组
 * @param {string} equipment - 器材选项: 'all' | 'bodyweight' | 'dumbbell' | 'gym'
 * @returns {Array} 过滤后的动作数组
 */
export function filterByEquipment(exercises, equipment) {
  if (equipment === 'all' || equipment === 'gym') {
    return exercises
  }
  if (equipment === 'bodyweight') {
    return exercises.filter(
      (ex) => (ex.equipment || '').toLowerCase() === 'body weight'
    )
  }
  if (equipment === 'dumbbell') {
    const eq = (ex) => (ex.equipment || '').toLowerCase()
    return exercises.filter(
      (ex) => eq(ex) === 'body weight' || eq(ex) === 'dumbbell'
    )
  }
  return exercises
}

/**
 * 按部位优先级和复合/孤立属性排序
 * primary 部位匹配 = 10 分（按位置递减），secondary 匹配 = 5 分（按位置递减）
 * 同分时复合动作（multi-muscle）优先
 * @param {Array} exercises - 动作数组（每个需含 category 字段）
 * @param {Array} primaryParts - 主要部位数组
 * @param {Array} secondaryParts - 辅助部位数组
 * @returns {Array} 排序后的新数组
 */
export function sortByPriority(exercises, primaryParts, secondaryParts) {
  // 构建部位 → 分数映射
  const scoreMap = {}
  primaryParts.forEach((part, i) => {
    scoreMap[part] = 10 - i
  })
  secondaryParts.forEach((part, i) => {
    const existing = scoreMap[part] || 0
    scoreMap[part] = existing + (5 - i)
  })

  return exercises.slice().sort((a, b) => {
    const pa = scoreMap[a.category] || 0
    const pb = scoreMap[b.category] || 0
    if (pa !== pb) return pb - pa
    // 同分时复合动作优先
    const ca = isCompound(a) ? 1 : 0
    const cb = isCompound(b) ? 1 : 0
    return cb - ca
  })
}

/**
 * 交替排列不同部位的动作，避免连续相同部位
 * @param {Array} exercises - 已排序的动作数组（每个需含 category 字段）
 * @returns {Array} 交替排列后的新数组
 */
export function interleaveByCategory(exercises) {
  if (exercises.length <= 1) return exercises.slice()

  const result = []
  const used = new Array(exercises.length).fill(false)
  let lastCategory = ''

  while (result.length < exercises.length) {
    let found = false
    // 优先选取与上一个不同部位的动作
    for (let i = 0; i < exercises.length; i++) {
      if (!used[i] && exercises[i].category !== lastCategory) {
        result.push(exercises[i])
        used[i] = true
        lastCategory = exercises[i].category
        found = true
        break
      }
    }
    // 如果所有剩余动作都和上一个同部位，则取第一个未使用的
    if (!found) {
      for (let j = 0; j < exercises.length; j++) {
        if (!used[j]) {
          result.push(exercises[j])
          used[j] = true
          lastCategory = exercises[j].category
          break
        }
      }
    }
  }

  return result
}

/**
 * 为动作分配组数和休息时间
 * 有氧动作（category === 'cardio'）: 4 组 / 组间休息 30s
 * 其他动作: 3 组 / 组间休息 60s
 * @param {Array} exercises - 动作数组
 * @returns {Array} 带有 sets / restBetweenSets / restBetweenExercises 字段的新数组
 */
export function assignSets(exercises) {
  return exercises.map((ex) => {
    const isCardioEx = ex.category === 'cardio'
    return {
      ...ex,
      sets: isCardioEx ? 4 : 3,
      durationPerSet: 45,
      restBetweenSets: isCardioEx ? 30 : 60,
      restBetweenExercises: 90
    }
  })
}

// ==================== 核心导出函数 ====================

/**
 * 计算训练计划总预计时长（秒）
 * 计算方式：所有动作的 sets * 45s + 组间休息 + 动作间休息
 * @param {Object} plan - 训练计划对象 { warmup, main, cooldown }
 * @returns {number} 总时长（秒）
 */
export function estimateDuration(plan) {
  let total = 0

  // 热身阶段
  plan.warmup.forEach((ex) => {
    total += ex.sets * (ex.durationPerSet || 30)
    total += (ex.sets - 1) * (ex.restBetweenSets || 0)
  })

  // 正式训练阶段
  plan.main.forEach((ex, i) => {
    total += ex.sets * (ex.durationPerSet || 45)
    total += (ex.sets - 1) * (ex.restBetweenSets || 0)
    if (i > 0) {
      total += ex.restBetweenExercises || 0
    }
  })

  // 拉伸放松阶段
  plan.cooldown.forEach((ex) => {
    total += ex.sets * (ex.durationPerSet || 30)
    total += (ex.sets - 1) * (ex.restBetweenSets || 0)
  })

  return total
}

/**
 * 生成训练计划（核心入口）
 *
 * @param {Object} config - 生成配置
 * @param {string} config.goal - 训练目标 key（对应 goalMap）
 * @param {number} config.duration - 时长（分钟），支持 15/20/30/45/60
 * @param {string} config.equipment - 器材选项: 'all' | 'bodyweight' | 'dumbbell' | 'gym'
 * @param {string} [config.lang='zh'] - 语言
 * @param {Array} allExercises - 所有分类动作的扁平数组（由调用方从 exercise store 获取）
 * @returns {Object|null} 训练计划对象:
 *   { warmup[], main[], cooldown[], estimatedDuration, config, id, createdAt }
 */
export function generatePlan(config, allExercises) {
  const { goal, duration, equipment, lang = 'zh' } = config

  // Step a: 目标映射 — 获取主要/辅助部位
  const goalConfig = goalMap[goal]
  if (!goalConfig) return null

  // Step d: 时长拆分 — 获取各阶段动作数量
  const slotConfig = durationMap[duration] || durationMap[30]

  // Step b: 器材过滤
  const filtered = filterByEquipment(allExercises, equipment)

  // 按 primary + secondary 部位筛选相关动作
  const allParts = goalConfig.primary.concat(goalConfig.secondary)
  const pool = filtered.filter((ex) => allParts.includes(ex.category))

  // 去重（按 id）
  const seen = new Set()
  const unique = pool.filter((ex) => {
    if (seen.has(ex.id)) return false
    seen.add(ex.id)
    return true
  })

  // Step c: 按部位优先级排序
  const sorted = sortByPriority(
    unique,
    goalConfig.primary,
    goalConfig.secondary
  )

  // Step e: 分离热身/拉伸/正式训练候选
  const warmupCandidates = sorted.filter((ex) => isWarmupExercise(ex))
  const cooldownCandidates = sorted.filter((ex) => isCooldownExercise(ex))
  const warmupIds = new Set(warmupCandidates.map((ex) => ex.id))
  const cooldownIds = new Set(cooldownCandidates.map((ex) => ex.id))
  const mainCandidates = sorted.filter(
    (ex) => !warmupIds.has(ex.id) && !cooldownIds.has(ex.id)
  )

  // 热身/拉伸候选不足时，从主候选中补充
  let warmupPool = warmupCandidates
  let cooldownPool = cooldownCandidates
  if (warmupPool.length < slotConfig.warmup) {
    warmupPool = warmupPool.concat(
      mainCandidates.slice(0, slotConfig.warmup - warmupPool.length)
    )
  }
  if (cooldownPool.length < slotConfig.cooldown) {
    cooldownPool = cooldownPool.concat(
      mainCandidates.slice(0, slotConfig.cooldown - cooldownPool.length)
    )
  }

  // Step f: 组装 — 随机选取热身和拉伸动作
  const warmup = pickRandom(warmupPool, slotConfig.warmup)
  const cooldown = pickRandom(cooldownPool, slotConfig.cooldown)

  // 从主候选中排除已选为热身/拉伸的动作
  const usedIds = new Set()
  warmup.forEach((ex) => usedIds.add(ex.id))
  cooldown.forEach((ex) => usedIds.add(ex.id))
  const remaining = mainCandidates.filter((ex) => !usedIds.has(ex.id))

  // 交替排列后截取所需数量
  const interleaved = interleaveByCategory(remaining)
  let main = interleaved.slice(0, slotConfig.main)

  // 正式训练候选不足时，从已选热身/拉伸之外的所有候选中补充
  if (main.length < slotConfig.main) {
    const usedInPlan = new Set([
      ...warmup.map((ex) => ex.id),
      ...cooldown.map((ex) => ex.id),
      ...main.map((ex) => ex.id)
    ])
    const extra = sorted.filter((ex) => !usedInPlan.has(ex.id))
    main = main.concat(
      pickRandom(extra, slotConfig.main - main.length)
    )
  }

  // Step g: 分配组数和休息时间
  main = assignSets(main)
  const warmupAssigned = warmup.map((ex) => ({
    ...ex,
    sets: 1,
    durationPerSet: 30,
    restBetweenSets: 0,
    restBetweenExercises: 0
  }))
  const cooldownAssigned = cooldown.map((ex) => ({
    ...ex,
    sets: 1,
    durationPerSet: 30,
    restBetweenSets: 0,
    restBetweenExercises: 0
  }))

  // Step h: 组装最终计划
  const plan = {
    id: 'plan_' + Date.now(),
    createdAt: new Date().toISOString(),
    config: {
      goal,
      goalName: goalConfig.name,
      duration,
      equipment,
      lang
    },
    warmup: warmupAssigned,
    main,
    cooldown: cooldownAssigned,
    estimatedDuration: 0
  }

  plan.estimatedDuration = estimateDuration(plan)

  return plan
}

/**
 * 替换计划中的一个动作
 * 从同部位的动作中随机选取一个替换（排除已在计划中的动作）
 *
 * @param {Object} plan - 当前训练计划
 * @param {number} sectionIndex - 阶段索引: 0=warmup, 1=main, 2=cooldown
 * @param {number} exerciseIndex - 动作在该阶段中的索引
 * @param {Array} allExercises - 所有动作的扁平数组
 * @param {string} equipment - 器材过滤条件
 * @returns {Object} 新的计划对象（不可变替换）
 */
export function replaceExercise(plan, sectionIndex, exerciseIndex, allExercises, equipment) {
  const sections = ['warmup', 'main', 'cooldown']
  const section = sections[sectionIndex]
  if (!section) return plan

  const current = plan[section][exerciseIndex]
  if (!current) return plan

  // 从同部位加载候选并按器材过滤
  const sameCategory = allExercises.filter(
    (ex) => ex.category === current.category
  )
  const filtered = filterByEquipment(sameCategory, equipment)

  // 排除已在计划中的动作（按 id）
  const usedIds = new Set()
  plan.warmup.forEach((ex) => usedIds.add(ex.id))
  plan.main.forEach((ex) => usedIds.add(ex.id))
  plan.cooldown.forEach((ex) => usedIds.add(ex.id))
  const available = filtered.filter((ex) => !usedIds.has(ex.id))

  if (available.length === 0) return plan

  // 随机选取一个替换动作
  const replacement = pickRandom(available, 1)[0]

  // 保留原有的组数和休息配置
  const assigned = {
    ...replacement,
    sets: current.sets,
    durationPerSet: current.durationPerSet,
    restBetweenSets: current.restBetweenSets,
    restBetweenExercises: current.restBetweenExercises
  }

  // 不可变替换：生成新的 plan 对象
  const newSection = plan[section].slice()
  newSection[exerciseIndex] = assigned

  const newPlan = {
    ...plan,
    [section]: newSection,
    estimatedDuration: 0
  }
  newPlan.estimatedDuration = estimateDuration(newPlan)

  return newPlan
}