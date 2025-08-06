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

      // 转换API数据格式，保存完整题目信息
      const formattedQuestions = (response.questions || []).map(
        (question, index) => {
          const questionIndex = (this.data.currentPage - 1) * 10 + index + 1;
          return {
            id: question.id,
            questionIndex: questionIndex, // 用于显示题目序号和导航
            image: question.question_image_url
              ? `${baseUrl}/api/uploads/${question.question_image_url}`
              : "/images/question-placeholder.png",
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
