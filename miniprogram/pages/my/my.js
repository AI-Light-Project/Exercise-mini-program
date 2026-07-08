// pages/my/my.js
const dataUtil = require('../../utils/data')
const storageUtil = require('../../utils/storage')

Page({
  data: {
    lang: 'zh',
    stats: {
      totalWorkouts: 0,
      streakDays: 0,
      totalExercises: 0
    }
  },

  onShow() {
    const lang = wx.getStorageSync('lang') || 'zh'
    this.setData({ lang })
    this.loadStats()
  },

  // 加载统计数据
  loadStats() {
    const stats = storageUtil.getWorkoutStats()
    this.setData({ stats })
  },

  // 跳转收藏列表
  goFavorites() {
    wx.navigateTo({
      url: '/pages/category/category?mode=search&filter=favorites'
    })
  },

  // 跳转训练记录
  goHistory() {
    const history = storageUtil.getWorkoutHistory()
    if (history.length === 0) {
      wx.showToast({
        title: this.data.lang === 'zh' ? '暂无训练记录' : 'No records',
        icon: 'none'
      })
      return
    }
    // 简单展示最近记录
    let content = ''
    const lang = this.data.lang
    history.slice(0, 5).forEach((record, i) => {
      const count = record.exercises ? record.exercises.length : 0
      const mins = Math.floor((record.duration || 0) / 60)
      content += record.date + ' | ' +
        (lang === 'zh' ? count + '个动作' : count + ' exercises') +
        ' | ' + mins + 'min\n'
    })

    wx.showModal({
      title: lang === 'zh' ? '最近训练记录' : 'Recent Records',
      content: content.trim(),
      showCancel: false
    })
  },

  // 切换语言
  switchLang() {
    const newLang = this.data.lang === 'zh' ? 'en' : 'zh'
    wx.setStorageSync('lang', newLang)
    this.setData({ lang: newLang })
    wx.showToast({
      title: newLang === 'zh' ? '已切换为中文' : 'Switched to English',
      icon: 'none'
    })
  },

  // 清除数据
  clearData() {
    wx.showModal({
      title: this.data.lang === 'zh' ? '确认清除' : 'Confirm Clear',
      content: this.data.lang === 'zh' ? '确定清除所有本地数据？（收藏、训练记录等）' : 'Clear all local data? (favorites, history, etc.)',
      success: (res) => {
        if (res.confirm) {
          storageUtil.clearAllData()
          this.setData({
            stats: { totalWorkouts: 0, streakDays: 0, totalExercises: 0 }
          })
          wx.showToast({
            title: this.data.lang === 'zh' ? '已清除' : 'Cleared',
            icon: 'success'
          })
        }
      }
    })
  }
})