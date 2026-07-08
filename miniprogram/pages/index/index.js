// pages/index/index.js
const dataUtil = require('../../utils/data')

Page({
  data: {
    lang: 'zh',
    greeting: '',
    dateStr: '',
    todayPicks: [],
    categoryList: []
  },

  onLoad() {
    this.init()
  },

  onShow() {
    const lang = wx.getStorageSync('lang') || 'zh'
    if (lang !== this.data.lang) {
      this.setData({ lang })
      this.setGreeting()
    }
    this.loadCategoryList()
  },

  init() {
    const lang = wx.getStorageSync('lang') || 'zh'
    this.setData({ lang })
    this.setGreeting()
    this.loadCategoryList()
    this.loadTodayPicks()
  },

  setGreeting() {
    const hour = new Date().getHours()
    const lang = this.data.lang
    let greeting = ''
    if (lang === 'zh') {
      if (hour < 6) greeting = '夜深了，注意休息'
      else if (hour < 9) greeting = '早上好，开始运动'
      else if (hour < 12) greeting = '上午好，保持活力'
      else if (hour < 14) greeting = '中午好，适当休息'
      else if (hour < 18) greeting = '下午好，加油锻炼'
      else if (hour < 22) greeting = '晚上好，坚持运动'
      else greeting = '夜深了，注意休息'
    } else {
      if (hour < 6) greeting = 'Late night, take a rest'
      else if (hour < 12) greeting = 'Good Morning'
      else if (hour < 18) greeting = 'Good Afternoon'
      else greeting = 'Good Evening'
    }
    const now = new Date()
    const dateStr = lang === 'zh'
      ? now.getFullYear() + '年' + (now.getMonth() + 1) + '月' + now.getDate() + '日'
      : now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })
    this.setData({ greeting, dateStr })
  },

  switchLang() {
    const newLang = this.data.lang === 'zh' ? 'en' : 'zh'
    wx.setStorageSync('lang', newLang)
    this.setData({ lang: newLang })
    this.setGreeting()
    this.loadTodayPicks()
  },

  loadCategoryList() {
    const list = dataUtil.getCategoryList()
    this.setData({ categoryList: list })
  },

  loadTodayPicks() {
    const keys = dataUtil.getAllCategoryKeys()
    const picks = []
    const sampleKeys = keys.slice(0, 5)
    sampleKeys.forEach(key => {
      const exercises = dataUtil.loadExercisesByCategory(key)
      if (exercises.length > 0) {
        const randIndex = Math.floor(Math.random() * Math.min(exercises.length, 10))
        const ex = exercises[randIndex]
        picks.push({
          id: ex.id,
          name: ex.name,
          category: ex.category || key,
          target: ex.target || '',
          target_zh: dataUtil.formatTarget(ex.target, 'zh'),
          gifUrl: dataUtil.getGifUrl(ex.media_id),
          localGif: dataUtil.getLocalGifPath(ex.category || key, ex.media_id)
        })
      }
    })
    this.setData({ todayPicks: picks })
  },

  refreshPicks() {
    this.loadTodayPicks()
    wx.showToast({ title: this.data.lang === 'zh' ? '已刷新' : 'Refreshed', icon: 'none' })
  },

  onGifError(e) {
    console.log('GIF加载失败:', e)
  },

  goSearch() {
    wx.navigateTo({ url: '/pages/category/category?mode=search' })
  },

  goCategory(e) {
    const key = e.currentTarget.dataset.key
    wx.navigateTo({
      url: '/pages/category/category?category=' + encodeURIComponent(key)
    })
  },

  goDetail(e) {
    const item = e.currentTarget.dataset.item
    wx.navigateTo({
      url: '/pages/detail/detail?id=' + item.id + '&category=' + encodeURIComponent(item.category)
    })
  },

  startRandomWorkout() {
    wx.navigateTo({ url: '/pages/workout/workout?mode=random' })
  },

  startBodyweightWorkout() {
    wx.navigateTo({ url: '/pages/workout/workout?mode=bodyweight' })
  },

  goPlanGenerator() {
    wx.navigateTo({ url: '/pages/plan-generator/plan-generator' })
  }
})
