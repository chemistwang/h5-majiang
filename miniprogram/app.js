// app.js
App({
  onLaunch() {
    // 检查登录状态
    this.checkLoginStatus();
    
    // 初始化TDesign
    wx.cloud.init();
  },

  globalData: {
    userInfo: null,
    isLoggedIn: false,
    soundEnabled: true,
    baseUrl: 'https://your-api-domain.com/api'
  },

  checkLoginStatus() {
    const token = wx.getStorageSync('token');
    if (token) {
      this.globalData.isLoggedIn = true;
      this.getUserInfo();
    }
  },

  getUserInfo() {
    wx.request({
      url: `${this.globalData.baseUrl}/user/profile`,
      header: {
        'Authorization': `Bearer ${wx.getStorageSync('token')}`
      },
      success: (res) => {
        if (res.data.code === 200) {
          this.globalData.userInfo = res.data.data;
          this.globalData.soundEnabled = res.data.data.sound_enabled;
        }
      }
    });
  },

  login(code) {
    return new Promise((resolve, reject) => {
      wx.request({
        url: `${this.globalData.baseUrl}/auth/wechat-login`,
        method: 'POST',
        data: { code },
        success: (res) => {
          if (res.data.code === 200) {
            wx.setStorageSync('token', res.data.data.token);
            this.globalData.isLoggedIn = true;
            this.globalData.userInfo = res.data.data.user;
            resolve(res.data.data);
          } else {
            reject(res.data.message);
          }
        },
        fail: reject
      });
    });
  }
});