// mistakes.js
const API = require('../../utils/api');

Page({
  data: {
    categories: [],
    activeTab: null,
    mistakes: [],
    showDetailDialog: false,
    selectedMistake: null
  },

  onLoad() {
    this.initPage();
  },

  async initPage() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      // 获取分类列表
      const categories = await API.getCategories();
      this.setData({ 
        categories,
        activeTab: categories.length > 0 ? categories[0].id : null
      });
      
      if (categories.length > 0) {
        await this.loadMistakes(categories[0].id);
      }
      
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  async onTabChange(e) {
    const categoryId = e.detail.value;
    this.setData({ 
      activeTab: categoryId,
      mistakes: []
    });
    
    await this.loadMistakes(categoryId);
  },

  async loadMistakes(categoryId) {
    wx.showLoading({ title: '加载错题...' });
    
    try {
      const mistakes = await API.getMistakes(categoryId);
      
      // 格式化时间
      const formattedMistakes = mistakes.map(mistake => ({
        ...mistake,
        last_wrong_at: this.formatTime(mistake.last_wrong_at)
      }));
      
      this.setData({ mistakes: formattedMistakes });
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载错题失败:', error);
      wx.showToast({
        title: '加载错题失败',
        icon: 'none'
      });
    }
  },

  formatTime(timeString) {
    const time = new Date(timeString);
    const now = new Date();
    const diff = now - time;
    
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (days > 0) {
      return `${days}天前`;
    } else if (hours > 0) {
      return `${hours}小时前`;
    } else if (minutes > 0) {
      return `${minutes}分钟前`;
    } else {
      return '刚刚';
    }
  },

  onMistakeTap(e) {
    const mistake = e.currentTarget.dataset.mistake;
    this.setData({
      selectedMistake: mistake,
      showDetailDialog: true
    });
  },

  onRetryTap(e) {
    e.stopPropagation();
    const mistake = e.currentTarget.dataset.mistake;
    this.retryQuestion(mistake);
  },

  async onMasterTap(e) {
    e.stopPropagation();
    const questionId = e.currentTarget.dataset.questionId;
    
    wx.showModal({
      title: '确认操作',
      content: '确定标记此题为已掌握吗？',
      success: async (res) => {
        if (res.confirm) {
          try {
            await API.markMastered(questionId);
            wx.showToast({
              title: '标记成功',
              icon: 'success'
            });
            
            // 从列表中移除该错题
            const newMistakes = this.data.mistakes.filter(
              mistake => mistake.question_id !== questionId
            );
            this.setData({ mistakes: newMistakes });
            
          } catch (error) {
            wx.showToast({
              title: '操作失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  onRetryFromDetail() {
    this.setData({ showDetailDialog: false });
    if (this.data.selectedMistake) {
      this.retryQuestion(this.data.selectedMistake);
    }
  },

  onCloseDetail() {
    this.setData({ 
      showDetailDialog: false,
      selectedMistake: null
    });
  },

  retryQuestion(mistake) {
    // 跳转到对应的题目练习页面
    const category = this.data.categories.find(cat => cat.id === mistake.category_id);
    if (category) {
      wx.navigateTo({
        url: `/pages/question/index?categoryId=${category.id}&categoryName=${category.name}&questionId=${mistake.question_id}`
      });
    }
  },

  getOptionImage(mistake, option) {
    const optionKey = `option_${option.toLowerCase()}_image`;
    return mistake[optionKey] || '';
  }
});