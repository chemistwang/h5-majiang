// index.js
const API = require('../../utils/api');
const app = getApp();

Page({
  data: {
    userInfo: {},
    categories: [],
    showLoginDialog: false
  },

  onLoad() {
    this.initPage();
  },

  onShow() {
    if (app.globalData.isLoggedIn) {
      this.setData({
        userInfo: app.globalData.userInfo
      });
    }
  },

  async initPage() {
    // 检查登录状态
    if (!app.globalData.isLoggedIn) {
      this.autoLogin();
    } else {
      this.setData({
        userInfo: app.globalData.userInfo
      });
    }
    
    // 加载分类数据
    await this.loadCategories();
  },

  async autoLogin() {
    wx.showLoading({ title: '登录中...' });
    
    wx.login({
      success: async (res) => {
        try {
          const result = await app.login(res.code);
          this.setData({
            userInfo: result.user
          });
          wx.hideLoading();
        } catch (error) {
          wx.hideLoading();
          wx.showToast({
            title: '自动登录失败',
            icon: 'none'
          });
        }
      },
      fail: () => {
        wx.hideLoading();
        wx.showToast({
          title: '登录失败',
          icon: 'none'
        });
      }
    });
  },

  async loadCategories() {
    try {
      const categories = await API.getCategories();
      this.setData({ categories });
    } catch (error) {
      console.error('加载分类失败:', error);
    }
  },

  onCategoryTap(e) {
    if (!app.globalData.isLoggedIn) {
      this.setData({ showLoginDialog: true });
      return;
    }

    const code = e.currentTarget.dataset.code;
    const category = this.data.categories.find(cat => cat.code === code);
    
    if (category) {
      wx.navigateTo({
        url: `/pages/question/index?categoryId=${category.id}&categoryName=${category.name}`
      });
    }
  },

  onNavigate(e) {
    if (!app.globalData.isLoggedIn) {
      this.setData({ showLoginDialog: true });
      return;
    }

    const page = e.currentTarget.dataset.page;
    wx.navigateTo({
      url: `/pages/${page}/index`
    });
  },

  onEbookTap(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({
      url: `/pages/ebook/index?type=${type}`
    });
  },

  onComingSoon() {
    wx.showToast({
      title: '功能即将上线',
      icon: 'none'
    });
  },

  onLogin() {
    this.setData({ showLoginDialog: false });
    this.autoLogin();
  },

  onCloseDialog() {
    this.setData({ showLoginDialog: false });
  }
});