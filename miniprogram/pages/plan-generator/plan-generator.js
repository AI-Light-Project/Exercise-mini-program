// pages/plan-generator/plan-generator.js
var planGen = require('../../utils/plan-generator')

Page({
  data: {
    // 默认选择
    goal: 'fullbody',
    duration: 30,
    equipment: 'all',

    // 训练目标选项
    goals: [
      { key: 'fullbody', label: '全身激活' },
      { key: 'upper', label: '上肢力量' },
      { key: 'lower', label: '下肢力量' },
      { key: 'core', label: '核心强化' },
      { key: 'cardio', label: '减脂燃脂' },
      { key: 'chest', label: '胸肌专项' },
      { key: 'back', label: '背部专项' },
      { key: 'shoulders', label: '肩部专项' }
    ],

    // 可用时长选项
    durations: [
      { key: 15, label: '15分钟' },
      { key: 20, label: '20分钟' },
      { key: 30, label: '30分钟' },
      { key: 45, label: '45分钟' },
      { key: 60, label: '60分钟' }
    ],

    // 器材条件选项
    equipments: [
      { key: 'all', label: '全部可用' },
      { key: 'bodyweight', label: '仅自重' },
      { key: 'dumbbell', label: '仅哑铃' },
      { key: 'gym', label: '健身房' }
    ],

    // 摘要数据
    exerciseCount: 0,
    durationText: ''
  },

  onLoad: function () {
    this.updateSummary()
  },

  selectGoal: function (e) {
    var key = e.currentTarget.dataset.key
    if (key === this.data.goal) return
    this.setData({ goal: key })
    this.updateSummary()
  },

  selectDuration: function (e) {
    var key = Number(e.currentTarget.dataset.key)
    if (key === this.data.duration) return
    this.setData({ duration: key })
    this.updateSummary()
  },

  selectEquipment: function (e) {
    var key = e.currentTarget.dataset.key
    if (key === this.data.equipment) return
    this.setData({ equipment: key })
    this.updateSummary()
  },

  // 任意选择变化时刷新摘要
  updateSummary: function () {
    var plan = planGen.generatePlan({
      goal: this.data.goal,
      duration: this.data.duration,
      equipment: this.data.equipment
    })

    if (!plan) {
      this.setData({ exerciseCount: 0, durationText: '约 0 分钟' })
      return
    }

    var count = plan.warmup.length + plan.main.length + plan.cooldown.length
    var minutes = Math.round(plan.estimatedDuration / 60)

    this.setData({
      exerciseCount: count,
      durationText: '约 ' + minutes + ' 分钟'
    })
  },

  // 生成计划 -> 跳转预览页
  generate: function () {
    var url = '/pages/plan-preview/plan-preview?goal=' + this.data.goal +
      '&duration=' + this.data.duration +
      '&equipment=' + this.data.equipment
    wx.navigateTo({ url: url })
  }
})
