const API = require("../../utils/api");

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

      // 转换API数据格式
      const formattedQuestions = (response.questions || []).map(
        (question, index) => {
          const questionIndex = (this.data.currentPage - 1) * 10 + index + 1;
          return {
            id: question.id,
            questionIndex: questionIndex, // 用于显示题目序号和导航
            title: `第${questionIndex}题`,
            image: question.question_image_url
              ? `${baseUrl}/api/uploads/${question.question_image_url}`
              : "/images/question-placeholder.png",
            level_id: question.level_id,
            category_name: question.category_name,
            correct_answer: question.correct_answer,
          };
        }
      );

      this.setData({
        questions: [...this.data.questions, ...formattedQuestions],
        currentPage: this.data.currentPage + 1,
        totalCount: response.total || 0,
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
        errorMessage: "加载题目失败，正在使用模拟数据",
      });

      // 显示错误提示
      wx.showToast({
        title: "网络错误，使用模拟数据",
        icon: "none",
        duration: 2000,
      });

      // 如果API调用失败，使用模拟数据作为fallback
      this.loadMockQuestions();
    }
  },

  loadMockQuestions() {
    const mockQuestions = [];
    const startIndex = (this.data.currentPage - 1) * 10;

    for (let i = 1; i <= 10; i++) {
      const questionNum = startIndex + i;
      if (questionNum <= 100) {
        // 限制模拟数据总数
        mockQuestions.push({
          id: questionNum,
          questionIndex: questionNum,
          title: `第${questionNum}题`,
          image: "/images/question-placeholder.png",
          level_id: Math.ceil(questionNum / 10),
          category_name: "模拟分类",
          correct_answer: "A",
        });
      }
    }

    this.setData({
      questions: [...this.data.questions, ...mockQuestions],
      currentPage: this.data.currentPage + 1,
      totalCount: 100,
      hasMore: this.data.questions.length + mockQuestions.length < 100,
      loading: false,
    });
  },

  onQuestionTap(e) {
    const questionIndex = e.currentTarget.dataset.index;
    wx.navigateTo({
      url: `/pages/question/index?questionId=${questionIndex}`,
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
