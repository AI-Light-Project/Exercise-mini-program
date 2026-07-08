// pages/workout/workout.js
const dataUtil = require('../../utils/data')
const storageUtil = require('../../utils/storage')

Page({
  data: {
    lang: 'zh',
    currentMode: 'queue',
    queue: [],
    isTraining: false,
    workoutDone: false,
    trainingList: [],
    currentIndex: 0,
    currentExercise: null,
    timerSeconds: 60,
    timerDisplay: '01:00',
    isTimerRunning: false,
    timerInterval: null,
    totalSets: 5,
    currentSets: 0,
    doneExerciseCount: 0,
    doneDurationText: '',
    startTime: null
  },

  onLoad(options) {
    const lang = wx.getStorageSync('lang') || 'zh'
    this.setData({ lang })

    if (options.mode === 'random') {
      this.startRandomMode()
    } else if (options.mode === 'bodyweight') {
      this.startBodyweightMode()
    } else {
      this.loadQueue()
    }
  },

  onShow() {
    if (!this.data.isTraining && this.data.currentMode === 'queue') {
      this.loadQueue()
    }
  },

  onUnload() {
    this.clearTimer()
  },

  loadQueue() {
    const queue = storageUtil.getWorkoutQueue()
    this.setData({ queue })
  },

  removeFromQueue(e) {
    const id = e.currentTarget.dataset.id
    const newQueue = storageUtil.removeFromWorkoutQueue(id)
    this.setData({ queue: newQueue })
  },

  clearQueue() {
    wx.showModal({
      title: this.data.lang === 'zh' ? '确认清空' : 'Confirm',
      content: this.data.lang === 'zh' ? '确定清空训练队列？' : 'Clear workout queue?',
      success: (res) => {
        if (res.confirm) {
          storageUtil.setWorkoutQueue([])
          this.setData({ queue: [] })
        }
      }
    })
  },

  startRandomMode() {
    const allKeys = dataUtil.getAllCategoryKeys()
    const allExercises = []
    allKeys.forEach(key => {
      const exercises = dataUtil.loadExercisesByCategory(key)
      exercises.forEach(ex => {
        allExercises.push({
          id: ex.id,
          name: ex.name,
          category: ex.category || ex.body_part || key,
          target_zh: dataUtil.formatTarget(ex.target, this.data.lang),
          equipment_zh: dataUtil.formatEquipment(ex.equipment, this.data.lang),
          gifUrl: dataUtil.getGifUrl(ex.media_id),
          localGif: dataUtil.getLocalGifPath(ex.category || key, ex.media_id),
          media_id: ex.media_id
        })
      })
    })

    const shuffled = allExercises.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, Math.min(6, shuffled.length))

    this.setData({ currentMode: 'random', trainingList: selected, currentIndex: 0 })
    this.beginTraining(selected[0])
  },

  startBodyweightMode() {
    const allKeys = dataUtil.getAllCategoryKeys()
    const bodyweightExercises = []
    allKeys.forEach(key => {
      const exercises = dataUtil.loadExercisesByCategory(key)
      exercises.forEach(ex => {
        if (ex.equipment && ex.equipment.toLowerCase() === 'body weight') {
          bodyweightExercises.push({
            id: ex.id,
            name: ex.name,
            category: ex.category || ex.body_part || key,
            target_zh: dataUtil.formatTarget(ex.target, this.data.lang),
            equipment_zh: '自重',
            gifUrl: dataUtil.getGifUrl(ex.media_id),
            localGif: dataUtil.getLocalGifPath(ex.category || key, ex.media_id),
            media_id: ex.media_id
          })
        }
      })
    })

    const shuffled = bodyweightExercises.sort(() => Math.random() - 0.5)
    const selected = shuffled.slice(0, Math.min(6, shuffled.length))

    this.setData({ currentMode: 'bodyweight', trainingList: selected, currentIndex: 0 })
    this.beginTraining(selected[0])
  },

  goPlanGenerator() {
    wx.navigateTo({ url: '/pages/plan-generator/plan-generator' })
  },

  startTraining() {
    const queue = this.data.queue
    if (queue.length === 0) return

    const trainingList = queue.map(item => ({
      id: item.id,
      name: item.name,
      category: item.category || '',
      target_zh: item.target_zh || '',
      equipment_zh: item.equipment_zh || '',
      gifUrl: item.gifUrl || '',
      localGif: item.localGif || '',
      media_id: item.media_id || ''
    }))

    this.setData({ trainingList, currentIndex: 0 })
    this.beginTraining(trainingList[0])
  },

  beginTraining(exercise) {
    this.setData({
      isTraining: true,
      workoutDone: false,
      currentExercise: exercise,
      timerSeconds: 60,
      timerDisplay: '01:00',
      isTimerRunning: false,
      currentSets: 0,
      startTime: Date.now()
    })
    this.clearTimer()
  },

  toggleTimer() {
    if (this.data.isTimerRunning) {
      this.pauseTimer()
    } else {
      this.startTimer()
    }
  },

  startTimer() {
    this.setData({ isTimerRunning: true })
    this.data.timerInterval = setInterval(() => {
      let seconds = this.data.timerSeconds
      if (seconds <= 0) {
        this.pauseTimer()
        wx.vibrateShort()
        return
      }
      seconds--
      const mins = Math.floor(seconds / 60)
      const secs = seconds % 60
      this.setData({
        timerSeconds: seconds,
        timerDisplay: String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0')
      })
    }, 1000)
  },

  pauseTimer() {
    this.clearTimer()
    this.setData({ isTimerRunning: false })
  },

  resetTimer() {
    this.clearTimer()
    this.setData({
      timerSeconds: 60,
      timerDisplay: '01:00',
      isTimerRunning: false
    })
  },

  clearTimer() {
    if (this.data.timerInterval) {
      clearInterval(this.data.timerInterval)
      this.data.timerInterval = null
    }
  },

  markSet(e) {
    const setNum = e.currentTarget.dataset.set
    this.setData({ currentSets: setNum })
    wx.vibrateShort()
  },

  prevExercise() {
    const index = this.data.currentIndex - 1
    if (index >= 0) {
      this.switchExercise(index)
    }
  },

  nextExercise() {
    const index = this.data.currentIndex + 1
    if (index < this.data.trainingList.length) {
      this.switchExercise(index)
    } else {
      this.finishWorkout()
    }
  },

  switchExercise(index) {
    const exercise = this.data.trainingList[index]
    this.setData({
      currentIndex: index,
      currentExercise: exercise,
      timerSeconds: 60,
      timerDisplay: '01:00',
      isTimerRunning: false,
      currentSets: 0
    })
    this.clearTimer()
  },

  finishWorkout() {
    this.clearTimer()
    const duration = Math.floor((Date.now() - this.data.startTime) / 1000)
    const mins = Math.floor(duration / 60)
    const secs = duration % 60
    const durationText = mins > 0 ? mins + 'm' + secs + 's' : secs + 's'

    const record = {
      date: new Date().toISOString().split('T')[0],
      exercises: this.data.trainingList.map(ex => ({
        id: ex.id,
        name: ex.name,
        sets: this.data.totalSets
      })),
      duration: duration,
      mode: this.data.currentMode
    }
    storageUtil.saveWorkoutRecord(record)

    if (this.data.currentMode === 'queue') {
      storageUtil.setWorkoutQueue([])
    }

    this.setData({
      isTraining: false,
      workoutDone: true,
      doneExerciseCount: this.data.trainingList.length,
      doneDurationText: durationText
    })
  },

  backToQueue() {
    this.setData({
      currentMode: 'queue',
      isTraining: false,
      workoutDone: false,
      queue: []
    })
    this.loadQueue()
  },

  onGifError(e) {
    console.log('GIF加载失败:', e)
  }
})
