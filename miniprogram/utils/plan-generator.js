// utils/plan-generator.js - 训练计划生成引擎

var dataUtil = require('./data')

// 训练目标 → 部位优先级映射
var goalMap = {
  'fullbody': {
    name_zh: '全身激活',
    name_en: 'Full Body',
    primary: ['chest', 'back', 'upper legs'],
    secondary: ['waist', 'shoulders', 'upper arms']
  },
  'upper': {
    name_zh: '上肢力量',
    name_en: 'Upper Body',
    primary: ['chest', 'back', 'shoulders', 'upper arms'],
    secondary: ['waist', 'lower arms']
  },
  'lower': {
    name_zh: '下肢力量',
    name_en: 'Lower Body',
    primary: ['upper legs', 'lower legs'],
    secondary: ['waist', 'cardio']
  },
  'core': {
    name_zh: '核心强化',
    name_en: 'Core',
    primary: ['waist'],
    secondary: ['upper legs']
  },
  'cardio': {
    name_zh: '减脂燃脂',
    name_en: 'Fat Burn',
    primary: ['cardio', 'upper legs', 'waist'],
    secondary: ['upper arms', 'shoulders']
  },
  'chest': {
    name_zh: '胸肌专项',
    name_en: 'Chest Focus',
    primary: ['chest'],
    secondary: ['shoulders', 'upper arms']
  },
  'back': {
    name_zh: '背部专项',
    name_en: 'Back Focus',
    primary: ['back'],
    secondary: ['upper arms', 'shoulders']
  },
  'shoulders': {
    name_zh: '肩部专项',
    name_en: 'Shoulders Focus',
    primary: ['shoulders'],
    secondary: ['upper arms', 'chest']
  }
}

// 时长 → 动作数量分配
var durationMap = {
  15: { warmup: 1, main: 3, cooldown: 1 },
  20: { warmup: 1, main: 4, cooldown: 1 },
  30: { warmup: 1, main: 6, cooldown: 1 },
  45: { warmup: 2, main: 8, cooldown: 2 },
  60: { warmup: 2, main: 10, cooldown: 2 }
}

// 器材过滤规则
var equipmentFilter = {
  'all': null, // 不过滤
  'bodyweight': ['body weight'],
  'dumbbell': ['body weight', 'dumbbell'],
  'gym': null // 不过滤，但优先非自重
}

// 热身动作关键词
var warmupKeywords = ['march', 'jumping', 'jack', 'swing', 'circle', 'twist', 'rotate', 'skip', 'step', 'walk', 'raise', 'roll']
// 拉伸动作关键词
var cooldownKeywords = ['stretch', 'rotation', 'extend', 'reach', 'hold', 'pose', 'cobra', 'child', 'cat', 'downward', 'forward']

/**
 * 判断是否为复合动作（涉及多关节）
 */
function isCompound(exercise) {
  var name = (exercise.name || '').toLowerCase()
  var compoundKeywords = ['press', 'squat', 'deadlift', 'row', 'pull', 'push', 'clean', 'snatch', 'thruster', 'lunge', 'dip', 'chin', 'curl']
  return compoundKeywords.some(function(kw) { return name.indexOf(kw) > -1 })
}

/**
 * 判断是否适合作为热身
 */
function isWarmupExercise(exercise) {
  var name = (exercise.name || '').toLowerCase()
  return warmupKeywords.some(function(kw) { return name.indexOf(kw) > -1 })
}

/**
 * 判断是否适合作为拉伸
 */
function isCooldownExercise(exercise) {
  var name = (exercise.name || '').toLowerCase()
  return cooldownKeywords.some(function(kw) { return name.indexOf(kw) > -1 })
}

/**
 * 从数组中随机选取 n 个元素
 */
function pickRandom(arr, n) {
  var copy = arr.slice()
  var result = []
  for (var i = 0; i < n && copy.length > 0; i++) {
    var idx = Math.floor(Math.random() * copy.length)
    result.push(copy[idx])
    copy.splice(idx, 1)
  }
  return result
}

/**
 * 格式化动作对象
 */
function formatExercise(ex, category, lang) {
  return {
    id: ex.id,
    name: ex.name,
    category: category,
    target: ex.target || '',
    target_zh: dataUtil.formatTarget(ex.target, lang),
    equipment: ex.equipment || '',
    equipment_zh: dataUtil.formatEquipment(ex.equipment, lang),
    gifUrl: dataUtil.getGifUrl(ex.media_id),
    localGif: dataUtil.getLocalGifPath(category, ex.media_id),
    media_id: ex.media_id,
    instructions: ex.instructions || {},
    instruction_steps: ex.instruction_steps || {}
  }
}

/**
 * 根据器材条件过滤动作
 */
function filterByEquipment(exercises, equipment) {
  var allowed = equipmentFilter[equipment]
  if (!allowed) return exercises
  return exercises.filter(function(ex) {
    var eq = (ex.equipment || '').toLowerCase()
    return allowed.indexOf(eq) > -1
  })
}

/**
 * 按部位优先级和复合/孤立排序
 */
function sortByPriority(exercises, goal) {
  var config = goalMap[goal]
  if (!config) return exercises

  var priorityMap = {}
  config.primary.forEach(function(cat, i) { priorityMap[cat] = 10 - i })
  config.secondary.forEach(function(cat, i) { priorityMap[cat] = 5 - i })

  return exercises.slice().sort(function(a, b) {
    var pa = priorityMap[a.category] || 0
    var pb = priorityMap[b.category] || 0
    if (pa !== pb) return pb - pa
    // 同部位内复合动作优先
    var ca = isCompound(a) ? 1 : 0
    var cb = isCompound(b) ? 1 : 0
    return cb - ca
  })
}

/**
 * 交替排列不同部位的动作
 */
function interleaveByCategory(exercises) {
  if (exercises.length <= 1) return exercises
  var result = []
  var used = new Array(exercises.length).fill(false)
  var lastCategory = ''

  while (result.length < exercises.length) {
    var found = false
    for (var i = 0; i < exercises.length; i++) {
      if (!used[i] && exercises[i].category !== lastCategory) {
        result.push(exercises[i])
        used[i] = true
        lastCategory = exercises[i].category
        found = true
        break
      }
    }
    if (!found) {
      for (var j = 0; j < exercises.length; j++) {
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
 */
function assignSets(exercises, goal) {
  var isCardio = goal === 'cardio'
  var sets = isCardio ? 4 : 3
  var restBetweenSets = isCardio ? 30 : 60
  var restBetweenExercises = 90
  var durationPerSet = 45

  return exercises.map(function(ex, i) {
    return Object.assign({}, ex, {
      sets: sets,
      durationPerSet: durationPerSet,
      restBetweenSets: restBetweenSets,
      restBetweenExercises: restBetweenExercises
    })
  })
}

/**
 * 计算预计总时长（秒）
 */
function estimateDuration(plan) {
  var total = 0
  // 热身：每组30秒
  plan.warmup.forEach(function() { total += 30 })
  // 正式训练
  plan.main.forEach(function(ex, i) {
    total += ex.sets * ex.durationPerSet
    total += (ex.sets - 1) * ex.restBetweenSets
    if (i > 0) total += ex.restBetweenExercises
  })
  // 拉伸：每组30秒
  plan.cooldown.forEach(function() { total += 30 })
  return total
}

/**
 * 生成训练计划（核心入口）
 * @param {Object} config - { goal, duration, equipment, lang }
 * @returns {Object} plan - { warmup, main, cooldown, estimatedDuration, config }
 */
function generatePlan(config) {
  var goal = config.goal
  var duration = config.duration
  var equipment = config.equipment
  var lang = config.lang || 'zh'

  var goalConfig = goalMap[goal]
  if (!goalConfig) return null

  var slotConfig = durationMap[duration] || durationMap[30]

  // Step 1+2: 按部位加载并过滤动作
  var allCategories = goalConfig.primary.concat(goalConfig.secondary)
  var pool = []
  allCategories.forEach(function(cat) {
    var exercises = dataUtil.loadExercisesByCategory(cat)
    var filtered = filterByEquipment(exercises, equipment)
    filtered.forEach(function(ex) {
      pool.push(formatExercise(ex, cat, lang))
    })
  })

  // 去重
  var seen = {}
  pool = pool.filter(function(ex) {
    if (seen[ex.id]) return false
    seen[ex.id] = true
    return true
  })

  // Step 3: 排序 + 交替排列
  var sorted = sortByPriority(pool, goal)

  // 分离热身候选、拉伸候选、正式训练候选
  var warmupCandidates = sorted.filter(function(ex) { return isWarmupExercise(ex) })
  var cooldownCandidates = sorted.filter(function(ex) { return isCooldownExercise(ex) })
  var mainCandidates = sorted.filter(function(ex) {
    return warmupCandidates.indexOf(ex) === -1 && cooldownCandidates.indexOf(ex) === -1
  })

  // 如果热身/拉伸候选不足，从主候选中补充
  if (warmupCandidates.length < slotConfig.warmup) {
    warmupCandidates = warmupCandidates.concat(mainCandidates.slice(slotConfig.warmup - warmupCandidates.length))
  }
  if (cooldownCandidates.length < slotConfig.cooldown) {
    cooldownCandidates = cooldownCandidates.concat(mainCandidates.slice(slotConfig.cooldown - cooldownCandidates.length))
  }

  // Step 4: 按数量截取
  var warmup = pickRandom(warmupCandidates, slotConfig.warmup)
  var cooldown = pickRandom(cooldownCandidates, slotConfig.cooldown)

  // 正式训练候选：去掉已选为热身和拉伸的
  var usedIds = {}
  warmup.forEach(function(ex) { usedIds[ex.id] = true })
  cooldown.forEach(function(ex) { usedIds[ex.id] = true })
  mainCandidates = mainCandidates.filter(function(ex) { return !usedIds[ex.id] })

  // 交替排列后截取
  var interleaved = interleaveByCategory(mainCandidates)
  var main = interleaved.slice(0, slotConfig.main)

  // Step 5: 分配组数
  main = assignSets(main, goal)
  warmup = warmup.map(function(ex) {
    return Object.assign({}, ex, { sets: 1, durationPerSet: 30, restBetweenSets: 0, restBetweenExercises: 0 })
  })
  cooldown = cooldown.map(function(ex) {
    return Object.assign({}, ex, { sets: 1, durationPerSet: 30, restBetweenSets: 0, restBetweenExercises: 0 })
  })

  // Step 6: 组装
  var plan = {
    id: 'plan_' + Date.now(),
    createdAt: new Date().toISOString(),
    config: {
      goal: goal,
      goal_zh: goalConfig.name_zh,
      duration: duration,
      equipment: equipment
    },
    warmup: warmup,
    main: main,
    cooldown: cooldown,
    estimatedDuration: 0
  }
  plan.estimatedDuration = estimateDuration(plan)

  return plan
}

/**
 * 替换计划中的一个动作
 * @param {Object} plan - 当前计划
 * @param {number} sectionIndex - 0=warmup, 1=main, 2=cooldown
 * @param {number} exerciseIndex - 动作在section中的索引
 * @param {string} equipment - 器材条件
 * @returns {Object} 新的plan对象
 */
function replaceExercise(plan, sectionIndex, exerciseIndex, equipment) {
  var sections = ['warmup', 'main', 'cooldown']
  var section = sections[sectionIndex]
  var current = plan[section][exerciseIndex]
  if (!current) return plan

  // 从同部位加载候选
  var candidates = dataUtil.loadExercisesByCategory(current.category)
  var filtered = filterByEquipment(candidates, equipment)

  // 排除已在计划中的
  var usedIds = {}
  plan.warmup.concat(plan.main, plan.cooldown).forEach(function(ex) { usedIds[ex.id] = true })
  var available = filtered.filter(function(ex) { return !usedIds[ex.id] })

  if (available.length === 0) return plan

  var replacement = pickRandom(available, 1)[0]
  var formatted = formatExercise(replacement, current.category, 'zh')

  // 保留原有的组数配置
  formatted.sets = current.sets
  formatted.durationPerSet = current.durationPerSet
  formatted.restBetweenSets = current.restBetweenSets
  formatted.restBetweenExercises = current.restBetweenExercises

  var newSection = plan[section].slice()
  newSection[exerciseIndex] = formatted

  var newPlan = Object.assign({}, plan)
  newPlan[section] = newSection
  newPlan.estimatedDuration = estimateDuration(newPlan)
  return newPlan
}

module.exports = {
  goalMap: goalMap,
  durationMap: durationMap,
  generatePlan: generatePlan,
  replaceExercise: replaceExercise,
  estimateDuration: estimateDuration
}
