import { ref } from 'vue'
import { defineStore } from 'pinia'

// GIF 资源 CDN 基础路径
const GIF_CDN_BASE = 'https://static.exercisedb.dev/media/'

// 动态 JSON 文件路径映射
const DATA_FILE_MAP = {
  'waist': '@/static/data/pkg-waist.json',
  'upper arms': '@/static/data/pkg-upper-arms.json',
  'upper legs': '@/static/data/pkg-upper-legs.json',
  'back': '@/static/data/pkg-back.json',
  'chest': '@/static/data/pkg-chest.json',
  'shoulders': '@/static/data/pkg-shoulders.json',
  'lower legs': '@/static/data/pkg-lower-legs.json',
  'lower arms': '@/static/data/pkg-lower-arms.json',
  'cardio': '@/static/data/pkg-cardio.json',
  'neck': '@/static/data/pkg-neck.json'
}

// 器材中英文映射表
const EQUIPMENT_MAP = {
  'body weight': { zh: '自重', en: 'Body Weight' },
  'dumbbell': { zh: '哑铃', en: 'Dumbbell' },
  'barbell': { zh: '杠铃', en: 'Barbell' },
  'cable': { zh: '绳索', en: 'Cable' },
  'machine': { zh: '器械', en: 'Machine' },
  'leverage machine': { zh: '杠杆器械', en: 'Leverage Machine' },
  'resistance band': { zh: '阻力带', en: 'Resistance Band' },
  'exercise ball': { zh: '瑜伽球', en: 'Exercise Ball' },
  'foam roll': { zh: '泡沫轴', en: 'Foam Roll' },
  'e-z curl bar': { zh: '曲杠', en: 'EZ Curl Bar' },
  'kettlebell': { zh: '壶铃', en: 'Kettlebell' },
  'roller': { zh: '滚轮', en: 'Roller' },
  'rope': { zh: '绳索', en: 'Rope' },
  'smith machine': { zh: '史密斯机', en: 'Smith Machine' },
  'stability ball': { zh: '稳定球', en: 'Stability Ball' },
  'band': { zh: '弹力带', en: 'Band' },
  'olympic barbell': { zh: '奥杠', en: 'Olympic Barbell' },
  'weighted': { zh: '负重', en: 'Weighted' },
  'bosu ball': { zh: 'BOSU球', en: 'Bosu Ball' },
  'trap bar': { zh: '六角杠', en: 'Trap Bar' },
  'sled': { zh: '推雪橇', en: 'Sled' },
  'rope attachment': { zh: '绳索配件', en: 'Rope Attachment' },
  'straight bar': { zh: '直杠', en: 'Straight Bar' },
  'cable machine': { zh: '绳索机', en: 'Cable Machine' },
  'bench': { zh: '卧推凳', en: 'Bench' },
  'wheel roller': { zh: '腹轮', en: 'Wheel Roller' },
  'mat': { zh: '垫子', en: 'Mat' },
  'bodyweight': { zh: '自重', en: 'Body Weight' },
  'medicne ball': { zh: '药球', en: 'Medicine Ball' },
  'pull-up bar': { zh: '引体架', en: 'Pull-up Bar' },
  'parallettes': { zh: '双杠', en: 'Parallettes' },
  'landmine': { zh: '地雷管', en: 'Landmine' },
  'box': { zh: '跳箱', en: 'Box' },
  'none': { zh: '无器材', en: 'None' },
  'nature': { zh: '自然', en: 'Nature' }
}

// 目标肌群中英文映射表
const TARGET_MAP = {
  'pectorals': { zh: '胸肌', en: 'Pectorals' },
  'deltoids': { zh: '三角肌', en: 'Deltoids' },
  'quads': { zh: '股四头肌', en: 'Quads' },
  'glutes': { zh: '臀肌', en: 'Glutes' },
  'lats': { zh: '背阔肌', en: 'Lats' },
  'hamstrings': { zh: '腘绳肌', en: 'Hamstrings' },
  'biceps': { zh: '肱二头肌', en: 'Biceps' },
  'triceps': { zh: '肱三头肌', en: 'Triceps' },
  'upper back': { zh: '上背部', en: 'Upper Back' },
  'abdominals': { zh: '腹肌', en: 'Abdominals' },
  'calves': { zh: '小腿', en: 'Calves' },
  'forearms': { zh: '前臂', en: 'Forearms' },
  'traps': { zh: '斜方肌', en: 'Traps' },
  'shoulders': { zh: '肩部', en: 'Shoulders' },
  'spine': { zh: '脊柱', en: 'Spine' },
  'adductors': { zh: '内收肌', en: 'Adductors' },
  'abductors': { zh: '外展肌', en: 'Abductors' },
  'levator scapulae': { zh: '肩胛提肌', en: 'Levator Scapulae' },
  'serratus anterior': { zh: '前锯肌', en: 'Serratus Anterior' },
  'obliques': { zh: '腹斜肌', en: 'Obliques' },
  'chest': { zh: '胸部', en: 'Chest' },
  'back': { zh: '背部', en: 'Back' },
  'waist': { zh: '腰部', en: 'Waist' },
  'neck': { zh: '颈部', en: 'Neck' },
  'hips': { zh: '髋部', en: 'Hips' },
  'cardiovascular system': { zh: '心肺', en: 'Cardio' },
  'legs': { zh: '腿部', en: 'Legs' },
  'shoulder': { zh: '肩部', en: 'Shoulder' },
  'lower legs': { zh: '小腿', en: 'Lower Legs' },
  'lower back': { zh: '下背部', en: 'Lower Back' },
  'upper arms': { zh: '上臂', en: 'Upper Arms' },
  'upper legs': { zh: '大腿', en: 'Upper Legs' },
  'lower arms': { zh: '前臂', en: 'Lower Arms' },
  'core': { zh: '核心', en: 'Core' },
  'whole body': { zh: '全身', en: 'Whole Body' },
  'ankles': { zh: '踝关节', en: 'Ankles' },
  ' wrists': { zh: '腕关节', en: 'Wrists' },
  'rear delts': { zh: '后三角肌', en: 'Rear Delts' }
}

// 分类配置列表
const CATEGORIES = [
  { key: 'waist', name: '腰腹', nameEn: 'Waist', pkg: 'pkg-waist', icon: 'fireflame-curved' },
  { key: 'upper arms', name: '手臂', nameEn: 'Arms', pkg: 'pkg-upper-arms', icon: 'hand-fist' },
  { key: 'upper legs', name: '腿部', nameEn: 'Legs', pkg: 'pkg-upper-legs', icon: 'person-walking' },
  { key: 'back', name: '背部', nameEn: 'Back', pkg: 'pkg-back', icon: 'arrow-up-left' },
  { key: 'chest', name: '胸部', nameEn: 'Chest', pkg: 'pkg-chest', icon: 'dumbbell' },
  { key: 'shoulders', name: '肩部', nameEn: 'Shoulders', pkg: 'pkg-shoulders', icon: 'flag' },
  { key: 'lower legs', name: '小腿', nameEn: 'Calves', pkg: 'pkg-lower-legs', icon: 'shoe-prints' },
  { key: 'lower arms', name: '前臂', nameEn: 'Forearms', pkg: 'pkg-lower-arms', icon: 'hand-back-fist' },
  { key: 'cardio', name: '有氧', nameEn: 'Cardio', pkg: 'pkg-cardio', icon: 'heart' },
  { key: 'neck', name: '颈部', nameEn: 'Neck', pkg: 'pkg-neck', icon: 'head-side' }
]

// 动态 import JSON 模块（每个分类对应一个 Promise 缓存）
const importCache = {}

function dynamicImport(category) {
  if (importCache[category]) return importCache[category]

  // #ifdef MP-WEIXIN
  // 微信小程序: 使用 require 动态加载
  const pathMap = {
    'waist': '/static/data/pkg-waist.json',
    'upper arms': '/static/data/pkg-upper-arms.json',
    'upper legs': '/static/data/pkg-upper-legs.json',
    'back': '/static/data/pkg-back.json',
    'chest': '/static/data/pkg-chest.json',
    'shoulders': '/static/data/pkg-shoulders.json',
    'lower legs': '/static/data/pkg-lower-legs.json',
    'lower arms': '/static/data/pkg-lower-arms.json',
    'cardio': '/static/data/pkg-cardio.json',
    'neck': '/static/data/pkg-neck.json'
  }
  try {
    const data = require(pathMap[category] || '')
    importCache[category] = Promise.resolve(Array.isArray(data) ? data : [])
    return importCache[category]
  } catch (e) {
    importCache[category] = Promise.resolve([])
    return importCache[category]
  }
  // #endif

  // #ifndef MP-WEIXIN
  // H5 / App: 使用 dynamic import
  const filePathMap = {
    'waist': () => import('@/static/data/pkg-waist.json'),
    'upper arms': () => import('@/static/data/pkg-upper-arms.json'),
    'upper legs': () => import('@/static/data/pkg-upper-legs.json'),
    'back': () => import('@/static/data/pkg-back.json'),
    'chest': () => import('@/static/data/pkg-chest.json'),
    'shoulders': () => import('@/static/data/pkg-shoulders.json'),
    'lower legs': () => import('@/static/data/pkg-lower-legs.json'),
    'lower arms': () => import('@/static/data/pkg-lower-arms.json'),
    'cardio': () => import('@/static/data/pkg-cardio.json'),
    'neck': () => import('@/static/data/pkg-neck.json')
  }
  const importer = filePathMap[category]
  if (importer) {
    importCache[category] = importer().then(m => {
      const data = m.default || m
      return Array.isArray(data) ? data : []
    })
    return importCache[category]
  }
  importCache[category] = Promise.resolve([])
  return importCache[category]
  // #endif
}

export const useExerciseStore = defineStore('exercise', () => {
  const categories = ref(CATEGORIES)
  const dataCache = ref({})

  /**
   * 根据分类加载并缓存数据（同步方式，兼容微信小程序）
   * @param {string} category - 分类 key
   * @returns {Array} 该分类的动作列表
   */
  function loadByCategory(category) {
    if (dataCache.value[category]) {
      return dataCache.value[category]
    }

    // #ifdef MP-WEIXIN
    const pathMap = {
      'waist': '/static/data/pkg-waist.json',
      'upper arms': '/static/data/pkg-upper-arms.json',
      'upper legs': '/static/data/pkg-upper-legs.json',
      'back': '/static/data/pkg-back.json',
      'chest': '/static/data/pkg-chest.json',
      'shoulders': '/static/data/pkg-shoulders.json',
      'lower legs': '/static/data/pkg-lower-legs.json',
      'lower arms': '/static/data/pkg-lower-arms.json',
      'cardio': '/static/data/pkg-cardio.json',
      'neck': '/static/data/pkg-neck.json'
    }
    try {
      const data = require(pathMap[category] || '')
      const arr = Array.isArray(data) ? data : []
      dataCache.value[category] = arr
      return arr
    } catch (e) {
      console.warn('Failed to load category:', category, e)
      dataCache.value[category] = []
      return []
    }
    // #endif

    // #ifndef MP-WEIXIN
    // H5/App: 返回空数组，调用者应使用 loadByCategoryAsync
    console.warn('Use loadByCategoryAsync on H5/App platform')
    return []
    // #endif
  }

  /**
   * 异步加载分类数据（H5/App 使用）
   */
  async function loadByCategoryAsync(category) {
    if (dataCache.value[category]) {
      return dataCache.value[category]
    }
    const data = await dynamicImport(category)
    dataCache.value[category] = data
    return data
  }

  function getCategoryList() {
    return categories.value.map(cat => ({
      ...cat,
      count: dataCache.value[cat.key] ? dataCache.value[cat.key].length : 0
    }))
  }

  function getAllKeys() {
    return categories.value.map(cat => cat.key)
  }

  function getCategoryZh(category) {
    const found = categories.value.find(cat => cat.key === category)
    return found ? found.name : category
  }

  function formatEquipment(eq, lang) {
    const key = (eq || '').toLowerCase().trim()
    const mapping = EQUIPMENT_MAP[key]
    return mapping ? (lang === 'en' ? mapping.en : mapping.zh) : (eq || '')
  }

  function formatTarget(target, lang) {
    const key = (target || '').toLowerCase().trim()
    const mapping = TARGET_MAP[key]
    return mapping ? (lang === 'en' ? mapping.en : mapping.zh) : (target || '')
  }

  function getGifUrl(mediaId) {
    return `${GIF_CDN_BASE}${mediaId}.gif`
  }

  function getCategoryConfig(category) {
    return categories.value.find(cat => cat.key === category)
  }

  return {
    categories,
    dataCache,
    loadByCategory,
    loadByCategoryAsync,
    getCategoryList,
    getAllKeys,
    getCategoryZh,
    formatEquipment,
    formatTarget,
    getGifUrl,
    getCategoryConfig
  }
})
