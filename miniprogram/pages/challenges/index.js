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
          const questionIndex = (this.data.currentPage - 1) * 10 + index + 1;
          return {
            id: question.id,
            questionIndex: questionIndex, // 用于显示题目序号和导航
            image: this.getRandomMajongIcon(), // 使用随机麻将图片
            level_id: question.level_id,
            category_name: question.category_name,
            correct_answer: question.correct_answer,
            // 保存完整题目数据用于传递
            fullQuestionData: {
              id: question.id,
              question_image_url: question.question_image_url,
              option_a_image: question.option_a_image,
              option_b_image: question.option_b_image,
              option_c_image: question.option_c_image,
              option_d_image: question.option_d_image,
              correct_answer: question.correct_answer,
              correct_answer_image: question.correct_answer_image,
              explanation: question.explanation,
              audio_url: question.audio_url,
              level_id: question.level_id,
              category_name: question.category_name
            }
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
    app.globalData.currentQuestionData = questionData.fullQuestionData;
    app.globalData.allQuestions = this.data.questions.map(q => q.fullQuestionData);
    
    wx.navigateTo({
      url: `/pages/question/index?questionId=${questionData.questionIndex}`,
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
