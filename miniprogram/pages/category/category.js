// pages/category/category.js
const dataUtil = require('../../utils/data')
const storageUtil = require('../../utils/storage')

Page({
  data: {
    lang: 'zh',
    mode: 'category',
    category: '',
    categoryConfig: null,
    exercises: [],
    filteredExercises: [],
    equipmentList: [],
    selectedEquipment: '',
    searchText: '',
    searchFocus: true,
    searching: false,
    searched: false,
    searchResults: []
  },

  onLoad(options) {
    const lang = wx.getStorageSync('lang') || 'zh'
    this.setData({ lang })

    if (options.mode === 'search') {
      this.setData({ mode: 'search' })
      if (options.filter === 'favorites') {
        wx.setNavigationBarTitle({ title: lang === 'zh' ? '我的收藏' : 'My Favorites' })
        this.loadFavorites()
      } else {
        wx.setNavigationBarTitle({ title: lang === 'zh' ? '搜索' : 'Search' })
      }
    } else if (options.category) {
      const category = decodeURIComponent(options.category)
      const config = dataUtil.getCategoryConfig(category)
      this.setData({ category, categoryConfig: config })
      wx.setNavigationBarTitle({
        title: lang === 'zh' ? config.category_zh : config.name
      })
      this.loadCategoryExercises(category)
    }
  },

  loadFavorites() {
    const favIds = storageUtil.getFavorites()
    if (!favIds || favIds.length === 0) {
      this.setData({ searched: true, searchResults: [] })
      return
    }
    const allKeys = dataUtil.getAllCategoryKeys()
    let results = []
    allKeys.forEach(key => {
      const rawExercises = dataUtil.loadExercisesByCategory(key)
      rawExercises.forEach(ex => {
        if (favIds.indexOf(ex.id) > -1) {
          results.push(this.formatExercise(ex, key))
        }
      })
    })
    this.setData({ searched: true, searchResults: results })
  },

  loadCategoryExercises(category) {
    const rawExercises = dataUtil.loadExercisesByCategory(category)
    const exercises = rawExercises.map(ex => this.formatExercise(ex, category))

    const eqSet = new Set()
    rawExercises.forEach(ex => {
      if (ex.equipment) eqSet.add(ex.equipment.toLowerCase())
    })
    const equipmentList = ['', ...Array.from(eqSet)]

    this.setData({ exercises, filteredExercises: exercises, equipmentList })
  },

  formatExercise(ex, categoryHint) {
    const lang = this.data.lang
    const category = ex.category || ex.body_part || categoryHint || ''
    const mediaId = ex.media_id || ''
    return {
      id: ex.id,
      name: ex.name,
      category: category,
      target: ex.target || '',
      target_zh: dataUtil.formatTarget(ex.target, 'zh'),
      equipment: ex.equipment || '',
      equipment_zh: dataUtil.formatEquipment(ex.equipment, 'zh'),
      muscle_group: ex.muscle_group || '',
      muscle_group_zh: dataUtil.formatTarget(ex.muscle_group, 'zh'),
      gifUrl: dataUtil.getGifUrl(mediaId),
      localGif: dataUtil.getLocalGifPath(category, mediaId),
      secondary_muscles: ex.secondary_muscles || [],
      instructions: ex.instructions || {},
      instruction_steps: ex.instruction_steps || {},
      media_id: mediaId
    }
  },

  filterByEquipment(e) {
    const eq = e.currentTarget.dataset.eq
    const exercises = this.data.exercises
    let filtered
    if (eq === '') {
      filtered = exercises
    } else {
      filtered = exercises.filter(ex => ex.equipment && ex.equipment.toLowerCase() === eq)
    }
    this.setData({ selectedEquipment: eq, filteredExercises: filtered })
  },

  onSearchInput(e) {
    this.setData({ searchText: e.detail.value })
  },

  clearSearch() {
    this.setData({ searchText: '', searched: false, searchResults: [] })
  },

  doSearch() {
    const text = this.data.searchText.trim().toLowerCase()
    if (!text) return

    this.setData({ searching: true, searched: false })

    const allKeys = dataUtil.getAllCategoryKeys()
    let results = []

    allKeys.forEach(key => {
      const rawExercises = dataUtil.loadExercisesByCategory(key)
      rawExercises.forEach(ex => {
        const nameMatch = ex.name && ex.name.toLowerCase().indexOf(text) > -1
        const targetMatch = ex.target && ex.target.toLowerCase().indexOf(text) > -1
        const eqMatch = ex.equipment && ex.equipment.toLowerCase().indexOf(text) > -1
        const catMatch = ex.category && ex.category.toLowerCase().indexOf(text) > -1
        const zhTarget = dataUtil.formatTarget(ex.target, 'zh')
        const zhEq = dataUtil.formatEquipment(ex.equipment, 'zh')
        const zhCat = dataUtil.getCategoryZh(ex.category || key)
        const zhTargetMatch = zhTarget && zhTarget.indexOf(text) > -1
        const zhEqMatch = zhEq && zhEq.indexOf(text) > -1
        const zhCatMatch = zhCat && zhCat.indexOf(text) > -1

        if (nameMatch || targetMatch || eqMatch || catMatch || zhTargetMatch || zhEqMatch || zhCatMatch) {
          results.push(this.formatExercise(ex, key))
        }
      })
    })

    this.setData({ searching: false, searched: true, searchResults: results })
  },

  onGifError(e) {
    console.log('GIF加载失败:', e)
  },

  goDetail(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + item.id + '&category=' + encodeURIComponent(item.category)
    })
  }
})
