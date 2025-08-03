// API工具类
const app = getApp();

class API {
  static request(options) {
    return new Promise((resolve, reject) => {
      const { url, method = 'GET', data = {}, needAuth = true } = options;
      
      const header = {
        'content-type': 'application/json'
      };
      
      if (needAuth) {
        const token = wx.getStorageSync('token');
        if (token) {
          header['Authorization'] = `Bearer ${token}`;
        }
      }
      
      wx.request({
        url: `${app.globalData.baseUrl}${url}`,
        method,
        data,
        header,
        success: (res) => {
          if (res.data.code === 200) {
            resolve(res.data.data);
          } else if (res.data.code === 401) {
            // 未登录，跳转到登录
            this.handleUnauthorized();
            reject(res.data);
          } else {
            wx.showToast({
              title: res.data.message || '请求失败',
              icon: 'none'
            });
            reject(res.data);
          }
        },
        fail: (err) => {
          wx.showToast({
            title: '网络请求失败',
            icon: 'none'
          });
          reject(err);
        }
      });
    });
  }
  
  static handleUnauthorized() {
    wx.removeStorageSync('token');
    app.globalData.isLoggedIn = false;
    app.globalData.userInfo = null;
    
    // 重新登录
    this.login();
  }
  
  static login() {
    wx.login({
      success: async (res) => {
        try {
          const result = await app.login(res.code);
          wx.showToast({
            title: '登录成功',
            icon: 'success'
          });
        } catch (error) {
          wx.showToast({
            title: '登录失败',
            icon: 'none'
          });
        }
      }
    });
  }
  
  // 用户相关API
  static getUserProfile() {
    return this.request({ url: '/user/profile' });
  }
  
  static updateUserProfile(data) {
    return this.request({ 
      url: '/user/profile', 
      method: 'PUT', 
      data 
    });
  }
  
  static bindActivationCode(activation_code) {
    return this.request({
      url: '/user/activation',
      method: 'POST',
      data: { activation_code }
    });
  }
  
  // 分类和关卡API
  static getCategories() {
    return this.request({ 
      url: '/categories',
      needAuth: false 
    });
  }
  
  static getLevels(categoryId) {
    return this.request({ url: `/levels/category/${categoryId}` });
  }
  
  static getLevelDetail(levelId) {
    return this.request({ url: `/levels/${levelId}` });
  }
  
  // 题目相关API
  static getQuestions(levelId) {
    return this.request({ url: `/questions/level/${levelId}` });
  }
  
  static getQuestionDetail(questionId) {
    return this.request({ url: `/questions/${questionId}` });
  }
  
  static submitAnswer(data) {
    return this.request({
      url: '/answer/submit',
      method: 'POST',
      data
    });
  }
  
  static getProgress(levelId) {
    return this.request({ url: `/answer/progress/${levelId}` });
  }
  
  // 错题相关API
  static getMistakes(categoryId) {
    return this.request({ url: `/mistakes/category/${categoryId}` });
  }
  
  static markMastered(questionId) {
    return this.request({
      url: '/mistakes/master',
      method: 'POST',
      data: { question_id: questionId }
    });
  }
  
  // 视频和电子书API
  static getVideos() {
    return this.request({ 
      url: '/videos',
      needAuth: false 
    });
  }
  
  static getEbooks(type) {
    return this.request({ 
      url: `/ebooks/${type}`,
      needAuth: false 
    });
  }
}

module.exports = API;