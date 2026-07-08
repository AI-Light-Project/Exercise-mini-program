// pages/plan-preview/plan-preview.js
var planGen = require('../../utils/plan-generator')
var storage = require('../../utils/storage')
var dataUtil = require('../../utils/data')

Page({
  data: {
    plan: null,
    totalExercises: 0,
    durationText: '',
    equipment: ''
  },
  onLoad(options) {
    var goal = options.goal || 'fullbody'
    var duration = parseInt(options.duration) || 30
    var equipment = options.equipment || 'all'
    var lang = wx.getStorageSync('lang') || 'zh'
    var plan = planGen.generatePlan({ goal: goal, duration: duration, equipment: equipment, lang: lang })
    if (!plan) { wx.showToast({title:'生成失败', icon:'none'}); return }
    var total = plan.warmup.length + plan.main.length + plan.cooldown.length
    this.setData({
      plan: plan,
      totalExercises: total,
      durationText: '约 ' + Math.round(plan.estimatedDuration / 60) + ' 分钟',
      equipment: equipment
    })
  },
  replaceExercise(e) {
    var section = e.currentTarget.dataset.section  // 0,1,2
    var index = e.currentTarget.dataset.index
    var newPlan = planGen.replaceExercise(this.data.plan, section, index, this.data.equipment)
    this.setData({ plan: newPlan })
  },
  startTraining() {
    var plan = this.data.plan
    var queue = plan.warmup.concat(plan.main, plan.cooldown)
    // Save plan to history
    storage.savePlanHistory(plan)
    // Set workout queue
    storage.setWorkoutQueue(queue)
    wx.switchTab({ url: '/pages/workout/workout' })
  },
  saveOnly() {
    storage.savePlanHistory(this.data.plan)
    wx.showToast({ title: '已保存', icon: 'success' })
    setTimeout(function(){ wx.navigateBack() }, 1000)
  },
  onGifError(e) {
    // fallback handled in wxml
  }
})
