const API = require("../../utils/api");

// 麻将图标列表
const majongIcons = [
  "一万",
  "二万",
  "三万",
  "四万",
  "五万",
  "六万",
  "七万",
  "八万",
  "九万",
  "一条",
  "二条",
  "三条",
  "四条",
  "五条",
  "六条",
  "七条",
  "八条",
  "九条",
  "一饼",
  "二饼",
  "三饼",
  "四饼",
  "五饼",
  "六饼",
  "七饼",
  "八饼",
  "九饼",
  "北",
  "白板",
  "南",
  "中",
  "发",
  "东",
  "西",
];

Page({
  data: {
    questionId: null,
    currentQuestion: 1,
    totalQuestions: 1000,
    questionData: {
      title: "",
      image: "",
      prompt: "这手牌，应该打哪一张？",
      options: [
        { id: "A", text: "A", image: "" },
        { id: "B", text: "B", image: "" },
        { id: "C", text: "C", image: "" },
        { id: "D", text: "D", image: "" },
      ],
    },
    selectedAnswer: "",
    answered: false,
    correctAnswer: "A",
    answerExplanation: "",
    answerImage: "",
    showQuestionPicker: false,
    loading: false,
  },

  onLoad(options) {
    const { questionId } = options;
    this.setData({
      questionId: parseInt(questionId) || 1,
      currentQuestion: parseInt(questionId) || 1,
    });

    // 设置题目总数
    const app = getApp();
    if (app.globalData.allQuestions) {
      this.setData({
        totalQuestions: app.globalData.allQuestions.length,
      });
    }

    this.loadQuestion();
  },

  loadQuestion() {
    const questionIndex = this.data.currentQuestion;

    wx.setNavigationBarTitle({
      title: `第${questionIndex}题`,
    });

    this.setData({ loading: true });

    try {
      // 从全局数据中获取题目信息，不再调用接口
      const app = getApp();
      const questionData = this.getQuestionByIndex(questionIndex);

      if (questionData) {
        const baseUrl = app.globalData.baseUrl.replace("/api", "");

        // 转换数据格式为页面所需格式，题目图片使用接口返回的数据，选项图片使用本地assets资源
        const formattedQuestionData = {
          title: `第${questionIndex}题`,
          image: questionData.question_image_url ? `${baseUrl}/api/uploads/${questionData.question_image_url}` : this.getRandomMajongIcon(),
          prompt: "这手牌，应该打哪一张？",
          options: [
            {
              id: "A",
              text: "A",
              image: this.getMajongIconPath(questionData.option_a_image),
            },
            {
              id: "B",
              text: "B",
              image: this.getMajongIconPath(questionData.option_b_image),
            },
            {
              id: "C",
              text: "C",
              image: this.getMajongIconPath(questionData.option_c_image),
            },
            {
              id: "D",
              text: "D",
              image: this.getMajongIconPath(questionData.option_d_image),
            },
          ],
        };

        this.setData({
          questionData: formattedQuestionData,
          correctAnswer: questionData.correct_answer || "A",
          selectedAnswer: "",
          answered: false,
          answerExplanation: questionData.explanation || "",
          answerImage: questionData.audio_url
            ? `${baseUrl}/api/uploads/${questionData.audio_url}`
            : "",
          loading: false,
        });
      } else {
        throw new Error("题目不存在");
      }
    } catch (error) {
      console.error("加载题目失败:", error);
      this.setData({ loading: false });

      wx.showToast({
        title: "加载题目失败",
        icon: "none",
        duration: 2000,
      });
    }
  },

  // 获取麻将图标本地路径
  getMajongIconPath(iconName) {
    if (!iconName) return "/images/default-majong.png";
    return `/assets/majongIcon/${iconName}.jpg`;
  },

  // 随机获取麻将图标路径
  getRandomMajongIcon() {
    const randomIndex = Math.floor(Math.random() * majongIcons.length);
    return `/assets/majongIcon/${majongIcons[randomIndex]}.jpg`;
  },

  getQuestionByIndex(index) {
    const app = getApp();
    const allQuestions = app.globalData.allQuestions;

    if (!allQuestions || allQuestions.length === 0) {
      return null;
    }

    // 返回索引对应的题目（从1开始计数）
    return allQuestions[index - 1] || null;
  },

  onOptionTap(e) {
    if (this.data.answered) return;

    const option = e.currentTarget.dataset.option;
    this.setData({
      selectedAnswer: option,
      answered: true,
    });

    // 提交答案并获取结果
    this.submitAnswer(option);
  },

  submitAnswer(userAnswer) {
    try {
      const questionData = this.getQuestionByIndex(this.data.currentQuestion);
      if (!questionData) {
        throw new Error("题目数据不存在");
      }

      // 不再调用接口，直接使用本地数据
      const app = getApp();
      const baseUrl = app.globalData.baseUrl.replace("/api", "");

      this.setData({
        correctAnswer: questionData.correct_answer,
        answerExplanation:
          questionData.explanation ||
          `这道题的正确答案是${questionData.correct_answer}。这是一道拆塔题目，需要根据手牌的情况选择最优的打出方式。`,
        answerImage: questionData.correct_answer_image 
          ? this.getMajongIconPath(questionData.correct_answer_image)
          : "",
      });
    } catch (error) {
      console.error("处理答案失败:", error);
      wx.showToast({
        title: "处理答案失败",
        icon: "none",
        duration: 2000,
      });
    }
  },

  onNextQuestion() {
    if (!this.data.answered) return;

    const nextQuestion = this.data.currentQuestion + 1;
    if (nextQuestion <= this.data.totalQuestions) {
      this.setData({
        currentQuestion: nextQuestion,
        questionId: nextQuestion,
      });
      this.loadQuestion();
    } else {
      wx.showToast({
        title: "已是最后一题",
        icon: "none",
      });
    }
  },

  onPrevQuestion() {
    const prevQuestion = this.data.currentQuestion - 1;
    if (prevQuestion >= 1) {
      this.setData({
        currentQuestion: prevQuestion,
        questionId: prevQuestion,
      });
      this.loadQuestion();
    } else {
      wx.showToast({
        title: "已是第一题",
        icon: "none",
      });
    }
  },

  onSelectQuestionBank() {
    this.setData({ showQuestionPicker: true });
  },

  onQuestionPickerClose() {
    this.setData({ showQuestionPicker: false });
  },

  onQuestionSelect(e) {
    const questionNum = e.currentTarget.dataset.question;
    this.setData({
      currentQuestion: questionNum,
      questionId: questionNum,
      showQuestionPicker: false,
    });
    this.loadQuestion();
  },

  onPlayAudio() {
    // 播放题目相关的音频
    if (this.data.questionData.audio_url) {
      wx.playBackgroundAudio({
        dataUrl: this.data.questionData.audio_url,
        title: "题目解答音频",
      });
    } else {
      wx.showToast({
        title: "暂无音频",
        icon: "none",
      });
    }
  },

  onGoHome() {
    wx.switchTab({
      url: "/pages/challenges/index",
    });
  },

  onShow() {
    // 记录答题开始时间
    this.answerStartTime = Date.now();
  },
});
