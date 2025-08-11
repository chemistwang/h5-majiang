const API = require("../../utils/api");
const audioManager = require("../../utils/audio");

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
    levelId: null,
    currentLevelId: 1,
    categoryId: null,
    totalQuestions: 1000,
    currentQuestionIndex: 0,
    canGoPrev: false,
    canGoNext: false,
    allQuestions: [],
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
    audioUrl: "", // 存储解答音频的URL
    audioPlaying: false, // 音频播放状态
    showQuestionPicker: false,
    loading: false,
  },

  onLoad(options) {
    const { levelId, category_id } = options;
    this.setData({
      levelId: parseInt(levelId) || 1,
      currentLevelId: parseInt(levelId) || 1,
      categoryId: parseInt(category_id) || null,
    });

    // 如果有category_id参数，则从接口获取题目数据
    if (category_id) {
      this.loadQuestionsFromAPI(parseInt(category_id));
    } else {
      // 设置题目总数和当前索引（原有逻辑）
      const app = getApp();
      if (app.globalData.allQuestions) {
        const currentIndex = app.globalData.currentQuestionIndex || 0;
        const totalQuestions = app.globalData.allQuestions.length;

        this.setData({
          totalQuestions: totalQuestions,
          currentQuestionIndex: currentIndex,
          canGoPrev: currentIndex > 0,
          canGoNext: currentIndex < totalQuestions - 1,
          allQuestions: app.globalData.allQuestions,
        });
      }
      this.loadQuestion();
    }
  },

  loadQuestion() {
    const currentLevelId = this.data.currentLevelId;
    const categoryId = this.data.categoryId;

    // 根据category_id设置不同的导航栏标题
    const title = categoryId === 2 ? "红中麻将" : "拆塔训练";
    wx.setNavigationBarTitle({
      title,
    });

    this.setData({ loading: true });

    try {
      // 从全局数据中获取题目信息，不再调用接口
      const app = getApp();
      const questionData = app.globalData.currentQuestionData;

      if (questionData) {
        const baseUrl = app.globalData.baseUrl.replace("/api", "");

        // 转换数据格式为页面所需格式，题目图片使用接口返回的数据，选项图片使用本地assets资源
        const formattedQuestionData = {
          title: `第${currentLevelId}题`,
          image: questionData.question_image_url
            ? `${baseUrl}/api/uploads/${questionData.question_image_url}`
            : this.getRandomMajongIcon(),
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
          answerImage: "", // 保持为空，用于答案图片
          audioUrl: questionData.audio_url
            ? `${baseUrl}/api/uploads/${questionData.audio_url}`
            : "",
          audioPlaying: false, // 重置音频播放状态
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
      const app = getApp();
      const questionData = app.globalData.currentQuestionData;
      if (!questionData) {
        throw new Error("题目数据不存在");
      }

      // 不再调用接口，直接使用本地数据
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
    if (!this.data.canGoNext) return;

    const nextIndex = this.data.currentQuestionIndex + 1;
    const nextQuestionData = this.data.allQuestions[nextIndex];

    if (nextQuestionData) {
      // 更新页面数据
      this.setData({
        currentQuestionIndex: nextIndex,
        currentLevelId: nextQuestionData.level_id || this.data.currentLevelId,
        canGoPrev: nextIndex > 0,
        canGoNext: nextIndex < this.data.allQuestions.length - 1,
        // 重置答题状态
        selectedAnswer: "",
        answered: false,
        answerExplanation: "",
        answerImage: "",
      });

      // 如果是从API加载的数据，直接加载题目内容
      if (this.data.categoryId) {
        this.loadQuestionFromData(nextQuestionData);
      } else {
        // 原有逻辑：更新全局数据
        const app = getApp();
        app.globalData.currentQuestionData = nextQuestionData;
        app.globalData.currentQuestionIndex = nextIndex;
        this.loadQuestion();
      }
    }
  },

  onPrevQuestion() {
    if (!this.data.canGoPrev) return;

    const prevIndex = this.data.currentQuestionIndex - 1;
    const prevQuestionData = this.data.allQuestions[prevIndex];

    if (prevQuestionData) {
      // 更新页面数据
      this.setData({
        currentQuestionIndex: prevIndex,
        currentLevelId: prevQuestionData.level_id || this.data.currentLevelId,
        canGoPrev: prevIndex > 0,
        canGoNext: prevIndex < this.data.allQuestions.length - 1,
        // 重置答题状态
        selectedAnswer: "",
        answered: false,
        answerExplanation: "",
        answerImage: "",
      });

      // 如果是从API加载的数据，直接加载题目内容
      if (this.data.categoryId) {
        this.loadQuestionFromData(prevQuestionData);
      } else {
        // 原有逻辑：更新全局数据
        const app = getApp();
        app.globalData.currentQuestionData = prevQuestionData;
        app.globalData.currentQuestionIndex = prevIndex;
        this.loadQuestion();
      }
    }
  },

  onSelectQuestionBank() {
    this.setData({
      showQuestionPicker: true,
    });
  },

  onQuestionPickerClose() {
    this.setData({
      showQuestionPicker: false,
    });
  },

  onQuestionSelect(e) {
    const selectedQuestionIndex =
      parseInt(e.currentTarget.dataset.question) - 1;

    if (
      this.data.allQuestions &&
      this.data.allQuestions[selectedQuestionIndex]
    ) {
      const selectedQuestionData =
        this.data.allQuestions[selectedQuestionIndex];

      // 更新页面数据
      this.setData({
        currentQuestionIndex: selectedQuestionIndex,
        currentLevelId:
          selectedQuestionData.level_id || this.data.currentLevelId,
        canGoPrev: selectedQuestionIndex > 0,
        canGoNext: selectedQuestionIndex < this.data.allQuestions.length - 1,
        showQuestionPicker: false,
        // 重置答题状态
        selectedAnswer: "",
        answered: false,
        answerExplanation: "",
        answerImage: "",
      });

      // 如果是从API加载的数据，直接加载题目内容
      if (this.data.categoryId) {
        this.loadQuestionFromData(selectedQuestionData);
      } else {
        // 原有逻辑：更新全局数据
        const app = getApp();
        app.globalData.currentQuestionData = selectedQuestionData;
        app.globalData.currentQuestionIndex = selectedQuestionIndex;
        this.loadQuestion();
      }
    }
  },

  onPlayAudio() {
    console.log("🔊 点击语音播报按钮");

    // 检查是否有音频URL
    if (this.data.audioUrl) {
      if (this.data.audioPlaying) {
        // 如果正在播放，则停止播放
        console.log("⏹️ 停止音频播放");
        audioManager.stopBackgroundAudio();
        this.setData({ audioPlaying: false });

        wx.showToast({
          title: "音频播放已停止",
          icon: "success",
          duration: 1500,
        });
      } else {
        // 开始播放音频
        console.log("🎵 开始播放音频:", this.data.audioUrl);

        // 设置播放状态
        this.setData({ audioPlaying: true });

        // 使用音频管理器播放解答音频
        audioManager.playExplanation(this.data.audioUrl, "题目解答音频");

        // 监听音频播放结束
        const backgroundAudioManager = wx.getBackgroundAudioManager();
        backgroundAudioManager.onEnded(() => {
          console.log("🎵 音频播放结束");
          this.setData({ audioPlaying: false });
        });

        backgroundAudioManager.onError(() => {
          console.log("❌ 音频播放出错");
          this.setData({ audioPlaying: false });
        });

        wx.showToast({
          title: "开始播放音频",
          icon: "success",
          duration: 1500,
        });
      }
    } else {
      console.log("⚠️ 当前题目暂无音频");
      wx.showToast({
        title: "当前题目暂无音频",
        icon: "none",
        duration: 2000,
      });
    }
  },

  onGoHome() {
    wx.switchTab({
      url: "/pages/challenges/index",
    });
  },

  // 从API加载题目数据
  async loadQuestionsFromAPI(categoryId) {
    this.setData({ loading: true });

    try {
      // 获取用户openid用于会员检查
      const app = getApp();
      console.log(
        app.globalData.userInfo,
        " app.globalData.userInfo===== app.globalData.userInfo"
      );
      const userId = app.globalData.userInfo?.userId || "";

      const response = await API.getQuestions({
        category_id: categoryId,
        limit: 100,
        user_id: userId,
      });

      // 参考拆塔闯关的数据结构处理
      const questions = response.questions || [];

      if (questions && questions.length > 0) {
        this.setData({
          allQuestions: questions,
          totalQuestions: questions.length,
          currentQuestionIndex: 0,
          canGoPrev: false,
          canGoNext: questions.length > 1,
        });

        // 加载第一题
        this.loadQuestionFromData(questions[0]);
      } else {
        wx.showToast({
          title: "暂无题目数据",
          icon: "none",
        });
      }
    } catch (error) {
      console.error("加载题目失败:", error);
      wx.showToast({
        title: "加载题目失败",
        icon: "none",
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 从数据加载具体题目内容
  loadQuestionFromData(questionData) {
    const app = getApp();
    const baseUrl = app.globalData.baseUrl.replace("/api", "");

    const formattedQuestionData = {
      title: `第${this.data.currentQuestionIndex + 1}题`,
      image: questionData.question_image_url
        ? `${baseUrl}/api/uploads/${questionData.question_image_url}`
        : this.getRandomMajongIcon(),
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
      answerImage: questionData.correct_answer_image
        ? this.getMajongIconPath(questionData.correct_answer_image)
        : "",
      audioUrl: questionData.audio_url
        ? `${baseUrl}/api/uploads/${questionData.audio_url}`
        : "",
    });
  },

  onShow() {
    // 记录答题开始时间
    this.answerStartTime = Date.now();
  },

  onHide() {
    // 页面隐藏时停止音频播放
    console.log("📱 页面隐藏，停止音频播放");
    if (this.data.audioPlaying) {
      audioManager.stopBackgroundAudio();
      this.setData({ audioPlaying: false });
    }
  },

  onUnload() {
    // 页面卸载时停止音频播放
    console.log("📱 页面卸载，停止音频播放");
    if (this.data.audioPlaying) {
      audioManager.stopBackgroundAudio();
      this.setData({ audioPlaying: false });
    }
  },
});
