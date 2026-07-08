// pages/detail/detail.js
const dataUtil = require('../../utils/data')
const storageUtil = require('../../utils/storage')

Page({
  data: {
    lang: 'zh',
    exercise: null,
    isFav: false,
    secondaryMusclesText: [],
    instructionSteps: [],
    fullInstruction: ''
  },

  onLoad(options) {
    const lang = wx.getStorageSync('lang') || 'zh'
    this.setData({ lang })

    const id = options.id
    const category = options.category ? decodeURIComponent(options.category) : ''
    this.loadExercise(id, category)
  },

  loadExercise(id, category) {
    let exercise = null
    let foundCategory = category

    if (category) {
      const exercises = dataUtil.loadExercisesByCategory(category)
      exercise = exercises.find(ex => String(ex.id) === String(id))
    }

    if (!exercise) {
      const allKeys = dataUtil.getAllCategoryKeys()
      for (const key of allKeys) {
        const exercises = dataUtil.loadExercisesByCategory(key)
        exercise = exercises.find(ex => String(ex.id) === String(id))
        if (exercise) {
          foundCategory = key
          break
        }
      }
    }

    if (!exercise) {
      wx.showToast({ title: this.data.lang === 'zh' ? '动作不存在' : 'Not found', icon: 'none' })
      return
    }

    const lang = this.data.lang
    const exCategory = exercise.category || exercise.body_part || foundCategory || ''
    const mediaId = exercise.media_id || ''

    const formatted = {
      id: exercise.id,
      name: exercise.name,
      category: exCategory,
      target: exercise.target || '',
      target_zh: dataUtil.formatTarget(exercise.target, 'zh'),
      equipment: exercise.equipment || '',
      equipment_zh: dataUtil.formatEquipment(exercise.equipment, 'zh'),
      muscle_group: exercise.muscle_group || '',
      muscle_group_zh: dataUtil.formatTarget(exercise.muscle_group, 'zh'),
      gifUrl: dataUtil.getGifUrl(mediaId),
      localGif: dataUtil.getLocalGifPath(exCategory, mediaId),
      secondary_muscles: exercise.secondary_muscles || [],
      media_id: mediaId
    }

    // 次要肌肉中文名
    const secondaryMusclesText = (exercise.secondary_muscles || []).map(m =>
      dataUtil.formatTarget(m, lang)
    )

    // 步骤说明
    const rawSteps = exercise.instruction_steps || {}
    const steps = (rawSteps[lang] || rawSteps.zh || rawSteps.en || [])
    const instructionSteps = steps

    // 完整说明
    const rawInst = exercise.instructions || {}
    const fullInstruction = rawInst[lang] || rawInst.zh || rawInst.en || ''

    const isFav = storageUtil.isFavorite(exercise.id)

    this.setData({
      exercise: formatted,
      isFav,
      secondaryMusclesText,
      instructionSteps,
      fullInstruction
    })

    wx.setNavigationBarTitle({ title: formatted.name })
  },

  toggleFavorite() {
    const id = this.data.exercise.id
    const result = storageUtil.toggleFavorite(id)
    this.setData({ isFav: result })
    wx.showToast({
      title: result
        ? (this.data.lang === 'zh' ? '已收藏' : 'Saved')
        : (this.data.lang === 'zh' ? '已取消' : 'Removed'),
      icon: 'none'
    })
  },

  addToQueue() {
    const ex = this.data.exercise
    const result = storageUtil.addToWorkoutQueue({
      id: ex.id,
      name: ex.name,
      category: ex.category,
      target: ex.target,
      target_zh: ex.target_zh,
      equipment: ex.equipment,
      equipment_zh: ex.equipment_zh,
      gifUrl: ex.gifUrl,
      localGif: ex.localGif,
      media_id: ex.media_id
    })
    if (result) {
      wx.showToast({
        title: this.data.lang === 'zh' ? '已加入训练队列' : 'Added to queue',
        icon: 'success'
      })
    } else {
      wx.showToast({
        title: this.data.lang === 'zh' ? '已在队列中' : 'Already in queue',
        icon: 'none'
      })
    }
  },

  onGifError(e) {
    console.log('GIF加载失败:', e)
  }
})
