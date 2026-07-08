// utils/data.js - 核心数据工具

const GIF_CDN_BASE = 'https://static.exercisedb.dev/media/'

// 分类配置
const categories = {
  'waist': {
    name: 'Waist',
    category_zh: '腰腹',
    pkg: 'pkg-waist',
    count: 0, // 运行时从 data.json 加载
    icon: '🔥'
  },
  'upper arms': {
    name: 'Upper Arms',
    category_zh: '手臂',
    pkg: 'pkg-upper-arms',
    count: 0,
    icon: '💪'
  },
  'upper legs': {
    name: 'Upper Legs',
    category_zh: '腿部',
    pkg: 'pkg-upper-legs',
    count: 0,
    icon: '🦵'
  },
  'back': {
    name: 'Back',
    category_zh: '背部',
    pkg: 'pkg-back',
    count: 0,
    icon: '🔙'
  },
  'chest': {
    name: 'Chest',
    category_zh: '胸部',
    pkg: 'pkg-chest',
    count: 0,
    icon: '🏋️'
  },
  'shoulders': {
    name: 'Shoulders',
    category_zh: '肩部',
    pkg: 'pkg-shoulders',
    count: 0,
    icon: '🤸'
  },
  'lower legs': {
    name: 'Lower Legs',
    category_zh: '小腿',
    pkg: 'pkg-lower-legs',
    count: 0,
    icon: '🦶'
  },
  'lower arms': {
    name: 'Lower Arms',
    category_zh: '前臂',
    pkg: 'pkg-lower-arms',
    count: 0,
    icon: '🤜'
  },
  'cardio': {
    name: 'Cardio',
    category_zh: '有氧',
    pkg: 'pkg-cardio',
    count: 0,
    icon: '❤️'
  },
  'neck': {
    name: 'Neck',
    category_zh: '颈部',
    pkg: 'pkg-neck',
    count: 0,
    icon: '🧘'
  }
}

// 分包路径映射
const categoryPkgMap = {
  'waist': 'pkg-waist',
  'upper arms': 'pkg-upper-arms',
  'upper legs': 'pkg-upper-legs',
  'back': 'pkg-back',
  'chest': 'pkg-chest',
  'shoulders': 'pkg-shoulders',
  'lower legs': 'pkg-lower-legs',
  'lower arms': 'pkg-lower-arms',
  'cardio': 'pkg-cardio',
  'neck': 'pkg-neck'
}

// 器材名称映射（中英文）
const equipmentMap = {
  'assisted': { zh: '辅助器械', en: 'Assisted' },
  'band': { zh: '弹力带', en: 'Band' },
  'barbell': { zh: '杠铃', en: 'Barbell' },
  'body weight': { zh: '自重', en: 'Body Weight' },
  'bosu ball': { zh: 'BOSU球', en: 'BOSU Ball' },
  'cable': { zh: '绳索', en: 'Cable' },
  'dumbbell': { zh: '哑铃', en: 'Dumbbell' },
  'exercise ball': { zh: '健身球', en: 'Exercise Ball' },
  'ez curl bar': { zh: '曲杠', en: 'EZ Curl Bar' },
  'foam roll': { zh: '泡沫轴', en: 'Foam Roll' },
  'hammer': { zh: '锤式', en: 'Hammer' },
  'kettlebell': { zh: '壶铃', en: 'Kettlebell' },
  'leverage machine': { zh: '杠杆机', en: 'Leverage Machine' },
  'medicine ball': { zh: '药球', en: 'Medicine Ball' },
  'olympic barbell': { zh: '奥杠', en: 'Olympic Barbell' },
  'resistance band': { zh: '阻力带', en: 'Resistance Band' },
  'roller': { zh: '滚轮', en: 'Roller' },
  'rope': { zh: '绳索', en: 'Rope' },
  'skierg machine': { zh: '滑雪机', en: 'SkiErg Machine' },
  'sled machine': { zh: '推雪橇机', en: 'Sled Machine' },
  'smith machine': { zh: '史密斯机', en: 'Smith Machine' },
  'stability ball': { zh: '稳定球', en: 'Stability Ball' },
  'stationary bike': { zh: '健身车', en: 'Stationary Bike' },
  'stepper': { zh: '踏步机', en: 'Stepper' },
  'stretch bands': { zh: '拉伸带', en: 'Stretch Bands' },
  'suspension': { zh: '吊环', en: 'Suspension' },
  'tire': { zh: '轮胎', en: 'Tire' },
  'trap bar': { zh: '六角杠铃', en: 'Trap Bar' },
  'upper body ergometer': { zh: '上肢测功计', en: 'Upper Body Ergometer' },
  'weighted': { zh: '负重', en: 'Weighted' },
  'wheel roller': { zh: '腹肌轮', en: 'Wheel Roller' },
  'cable machine': { zh: '绳索机', en: 'Cable Machine' },
  'machine': { zh: '器械', en: 'Machine' },
  'elliptical machine': { zh: '椭圆机', en: 'Elliptical Machine' },
  'row machine': { zh: '划船机', en: 'Row Machine' },
  'assisted band': { zh: '辅助带', en: 'Assisted Band' },
  'leverage': { zh: '杠杆', en: 'Leverage' },
  'rope machine': { zh: '绳索机', en: 'Rope Machine' },
  'roller machine': { zh: '滚轮机', en: 'Roller Machine' }
}

// 目标肌肉名称映射（中英文）
const targetMap = {
  'adductors': { zh: '内收肌', en: 'Adductors' },
  'abductors': { zh: '外展肌', en: 'Abductors' },
  'biceps': { zh: '肱二头肌', en: 'Biceps' },
  'calves': { zh: '小腿肌', en: 'Calves' },
  'cardiovascular system': { zh: '心肺系统', en: 'Cardiovascular System' },
  'delts': { zh: '三角肌', en: 'Delts' },
  'forearms': { zh: '前臂', en: 'Forearms' },
  'glutes': { zh: '臀肌', en: 'Glutes' },
  'hamstrings': { zh: '腘绳肌', en: 'Hamstrings' },
  'lats': { zh: '背阔肌', en: 'Lats' },
  'levator scapulae': { zh: '肩胛提肌', en: 'Levator Scapulae' },
  'pectorals': { zh: '胸肌', en: 'Pectorals' },
  'quads': { zh: '股四头肌', en: 'Quads' },
  'serratus anterior': { zh: '前锯肌', en: 'Serratus Anterior' },
  'spine': { zh: '脊柱', en: 'Spine' },
  'traps': { zh: '斜方肌', en: 'Traps' },
  'triceps': { zh: '肱三头肌', en: 'Triceps' },
  'upper back': { zh: '上背', en: 'Upper Back' },
  'abs': { zh: '腹肌', en: 'Abs' },
  'obliques': { zh: '腹斜肌', en: 'Obliques' },
  'neck': { zh: '颈部', en: 'Neck' },
  'shoulders': { zh: '肩部', en: 'Shoulders' },
  'upper arms': { zh: '上臂', en: 'Upper Arms' },
  'upper legs': { zh: '大腿', en: 'Upper Legs' },
  'lower back': { zh: '下背', en: 'Lower Back' },
  'ankles': { zh: '踝关节', en: 'Ankles' },
  'groin': { zh: '腹股沟', en: 'Groin' },
  'hip flexors': { zh: '髂腰肌', en: 'Hip Flexors' },
  'rotator cuff': { zh: '旋转肌群', en: 'Rotator Cuff' },
  'scapulae': { zh: '肩胛骨', en: 'Scapulae' },
  'wrists': { zh: '腕部', en: 'Wrists' },
  'levator scapulae': { zh: '肩胛提肌', en: 'Levator Scapulae' },
  'rhomboids': { zh: '菱形肌', en: 'Rhomboids' },
  'soleus': { zh: '比目鱼肌', en: 'Soleus' },
  'tibialis': { zh: '胫骨前肌', en: 'Tibialis' },
  'levator ani': { zh: '提肛肌', en: 'Levator Ani' },
  'transversus abdominis': { zh: '腹横肌', en: 'Transversus Abdominis' }
}

/**
 * 根据分类加载分包数据
 * @param {string} category - 英文分类名
 * @returns {Array} 该分类的动作数据数组
 */
function loadExercisesByCategory(category) {
  try {
    const pkg = categoryPkgMap[category]
    if (!pkg) return []
    const data = require('../data/' + pkg + '.json')
    return data || []
  } catch (e) {
    console.warn('加载数据失败:', category, e)
    return []
  }
}

/**
 * 获取分类列表
 * @returns {Array} 分类配置数组
 */
function getCategoryList() {
  return Object.keys(categories).map(key => {
    const cat = categories[key]
    const data = loadExercisesByCategory(key)
    return {
      ...cat,
      key: key,
      count: data.length
    }
  })
}

/**
 * 格式化器材名称
 * @param {string} eq - 器材英文名
 * @param {string} lang - 语言 'zh' 或 'en'
 * @returns {string}
 */
function formatEquipment(eq, lang) {
  if (!eq) return lang === 'zh' ? '无器材' : 'No Equipment'
  const lower = eq.toLowerCase()
  const mapped = equipmentMap[lower]
  if (mapped) return mapped[lang] || mapped.en
  // 未知器材直接返回原名
  return eq
}

/**
 * 格式化目标肌肉名称
 * @param {string} target - 目标肌肉英文名
 * @param {string} lang - 语言 'zh' 或 'en'
 * @returns {string}
 */
function formatTarget(target, lang) {
  if (!target) return ''
  const lower = target.toLowerCase()
  const mapped = targetMap[lower]
  if (mapped) return mapped[lang] || mapped.en
  return target
}

/**
 * 获取GIF的CDN URL
 * @param {string} media_id - 媒体ID
 * @returns {string} CDN URL
 */
function getGifUrl(media_id) {
  if (!media_id) return ''
  return GIF_CDN_BASE + media_id + '.gif'
}

/**
 * 获取本地GIF路径
 * @param {string} category - 英文分类名
 * @param {string} media_id - 媒体ID
 * @returns {string} 本地路径
 */
function getLocalGifPath(category, media_id) {
  const pkg = categoryPkgMap[category]
  if (!pkg || !media_id) return ''
  return '/' + pkg + '/images/' + media_id + '.gif'
}

/**
 * 获取分类中文名
 * @param {string} category - 英文分类名
 * @returns {string}
 */
function getCategoryZh(category) {
  const cat = categories[category]
  return cat ? cat.category_zh : category
}

/**
 * 获取所有分类key列表
 * @returns {Array}
 */
function getAllCategoryKeys() {
  return Object.keys(categories)
}

/**
 * 获取分类配置
 * @param {string} category
 * @returns {Object}
 */
function getCategoryConfig(category) {
  return categories[category] || null
}

module.exports = {
  categories,
  categoryPkgMap,
  GIF_CDN_BASE,
  loadExercisesByCategory,
  getCategoryList,
  formatEquipment,
  formatTarget,
  getGifUrl,
  getLocalGifPath,
  getCategoryZh,
  getAllCategoryKeys,
  getCategoryConfig
}