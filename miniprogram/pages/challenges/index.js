const API = require("../../utils/api");

// 麻将图标列表
const majongIcons = [
  '一万', '二万', '三万', '四万', '五万', '六万', '七万', '八万', '九万',
  '一条', '二条', '三条', '四条', '五条', '六条', '七条', '八条', '九条',
  '一饼', '二饼', '三饼', '四饼', '五饼', '六饼', '七饼', '八饼', '九饼',
  '北', '白板', '南', '中', '发', '东', '西'
];

Page({
  data: {
    questions: [],
    currentPage: 1,
    hasMore: true,
    loading: false,
    totalCount: 0,
    error: false,
    errorMessage: "",
  },

  onLoad() {
    this.loadQuestions();
  },

  // 随机获取麻将图标路径
  getRandomMajongIcon() {
    const randomIndex = Math.floor(Math.random() * majongIcons.length);
    return `/assets/majongIcon/${majongIcons[randomIndex]}.jpg`;
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: "拆塔闯关",
    });
  },

  async loadQuestions() {
    if (this.data.loading || !this.data.hasMore) return;

    this.setData({ loading: true });

    try {
      // 调用API获取题目列表
      const response = await API.getQuestions({
        page: this.data.currentPage,
        limit: 10,
        category_id: 1,
      });

      const app = getApp();
      const baseUrl = app.globalData.baseUrl.replace("/api", "");

      // 转换API数据格式，保存完整题目信息
      const formattedQuestions = (response.questions || []).map(
        (question, index) => {
          return {
            ...question, // 直接使用API返回的完整数据
            image: this.getRandomMajongIcon(), // 添加随机麻将图片用于列表显示
          };
        }
      );

      this.setData({
        questions: [...this.data.questions, ...formattedQuestions],
        currentPage: this.data.currentPage + 1,
        totalCount: response.pagination.total || 0,
        hasMore:
          (response.questions || []).length === 10 &&
          this.data.questions.length + formattedQuestions.length <
            (response.total || 0),
        loading: false,
      });
    } catch (error) {
      console.error("加载题目失败:", error);
      this.setData({
        loading: false,
        error: true,
        errorMessage: "加载题目失败，请检查网络连接",
      });

      // 显示错误提示
      wx.showToast({
        title: "网络错误，请重试",
        icon: "none",
        duration: 2000,
      });
    }
  },

  onQuestionTap(e) {
    const questionIndex = e.currentTarget.dataset.index;
    const questionData = this.data.questions[questionIndex];
    
    // 将题目数据存储到全局，供question页面使用
    const app = getApp();
    app.globalData.currentQuestionData = questionData;
    app.globalData.allQuestions = this.data.questions;
    app.globalData.currentQuestionIndex = questionIndex; // 保存当前题目在列表中的索引
    
    wx.navigateTo({
      url: `/pages/question/index?levelId=${questionData.level_id}`,
    });
  },

  onReachBottom() {
    this.loadQuestions();
  },

  onRetry() {
    this.setData({
      questions: [],
      currentPage: 1,
      hasMore: true,
      error: false,
      errorMessage: "",
    });
    this.loadQuestions();
  },

  onPullDownRefresh() {
    this.setData({
      questions: [],
      currentPage: 1,
      hasMore: true,
      error: false,
      errorMessage: "",
    });
    this.loadQuestions().finally(() => {
      wx.stopPullDownRefresh();
    });
  },
});
