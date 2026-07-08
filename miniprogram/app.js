// app.js
App({
  onLaunch() {
    // 初始化语言设置
    let lang = wx.getStorageSync('lang');
    if (!lang) {
      lang = 'zh';
      wx.setStorageSync('lang', 'zh');
    }
    this.globalData.lang = lang;

    // 初始化收藏数据
    if (!wx.getStorageSync('favorites')) {
      wx.setStorageSync('favorites', []);
    }
    // 初始化训练历史
    if (!wx.getStorageSync('workoutHistory')) {
      wx.setStorageSync('workoutHistory', []);
    }
  },

  globalData: {
    lang: 'zh',
    userInfo: null
  }
})