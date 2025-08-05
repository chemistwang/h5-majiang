// index.js
const API = require('../../utils/api');
const app = getApp();

Page({
  data: {
    userInfo: {},
    categories: []
  },

  onLoad() {
    this.initPage();
  },

  onShow() {
    // 页面显示时的逻辑
  },

  async initPage() {
    // 加载分类数据
    await this.loadCategories();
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
    const code = e.currentTarget.dataset.code;
    
    // 为拆塔练习创建测试数据
    if (code === 'demolition') {
      wx.navigateTo({
        url: `/pages/question/index?categoryId=1&categoryName=拆塔练习`
      });
      return;
    }
    
    const category = this.data.categories.find(cat => cat.code === code);
    
    if (category) {
      wx.navigateTo({
        url: `/pages/question/index?categoryId=${category.id}&categoryName=${category.name}`
      });
    } else {
      wx.showToast({
        title: '功能开发中',
        icon: 'none'
      });
    }
  },

  onNavigate(e) {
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

});