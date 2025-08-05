const API = require('../../utils/api');

Page({
  data: {
    questions: [],
    currentPage: 1,
    hasMore: true,
    loading: false,
    totalCount: 1000
  },

  onLoad() {
    this.loadQuestions();
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: '拆塔闯关'
    });
  },

  async loadQuestions() {
    if (this.data.loading || !this.data.hasMore) return;
    
    this.setData({ loading: true });
    
    try {
      // 模拟题目数据
      const mockQuestions = [];
      const startIndex = (this.data.currentPage - 1) * 20;
      
      for (let i = 1; i <= 20; i++) {
        const questionNum = startIndex + i;
        if (questionNum <= this.data.totalCount) {
          mockQuestions.push({
            id: questionNum,
            title: `第${questionNum}题`,
            image: '/images/question-placeholder.png'
          });
        }
      }
      
      this.setData({
        questions: [...this.data.questions, ...mockQuestions],
        currentPage: this.data.currentPage + 1,
        hasMore: this.data.questions.length + mockQuestions.length < this.data.totalCount,
        loading: false
      });
    } catch (error) {
      console.error('加载题目失败:', error);
      this.setData({ loading: false });
    }
  },

  onQuestionTap(e) {
    const questionId = e.currentTarget.dataset.id;
    wx.navigateTo({
      url: `/pages/question/index?questionId=${questionId}`
    });
  },

  onReachBottom() {
    this.loadQuestions();
  }
});