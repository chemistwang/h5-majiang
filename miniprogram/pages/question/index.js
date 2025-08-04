// question.js
const API = require('../../utils/api');
const app = getApp();

Page({
  data: {
    categoryId: null,
    categoryName: '',
    currentLevelId: null,
    levels: [],
    questions: [],
    currentQuestionIndex: 0,
    currentQuestionData: {},
    currentQuestion: 1,
    totalQuestions: 10,
    progressPercentage: 0,
    selectedAnswer: '',
    answered: false,
    correctAnswer: '',
    explanation: '',
    audioUrl: '',
    soundEnabled: true,
    showCodeDialog: false,
    showLevelDialog: false,
    activationCode: '',
    selectedLevelId: null,
    answerStartTime: 0
  },

  onLoad(options) {
    const { categoryId, categoryName } = options;
    this.setData({
      categoryId: parseInt(categoryId),
      categoryName: categoryName || '练习模式'
    });
    
    wx.setNavigationBarTitle({
      title: this.data.categoryName
    });
    
    this.initPage();
  },

  async initPage() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      // 获取当前分类的关卡列表
      const levels = await API.getLevels(this.data.categoryId);
      this.setData({ levels });
      
      // 选择第一个可用关卡
      const firstLevel = levels.find(level => !level.is_completed) || levels[0];
      if (firstLevel) {
        await this.loadLevel(firstLevel.id);
      }
      
      // 获取用户音效设置
      if (app.globalData.userInfo) {
        this.setData({
          soundEnabled: app.globalData.userInfo.sound_enabled
        });
      }
      
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('API加载失败，使用测试数据:', error);
      
      // 使用测试数据
      this.loadTestData();
    }
  },

  loadTestData() {
    const testLevels = [
      { id: 1, name: '初级练习', is_completed: false },
      { id: 2, name: '中级练习', is_completed: false }
    ];
    
    const testQuestions = [
      {
        id: 1,
        question: '这是一道测试题目',
        options: ['选项A', '选项B', '选项C', '选项D'],
        image_url: '',
        audio_url: ''
      }
    ];
    
    this.setData({
      levels: testLevels,
      currentLevelId: 1,
      questions: testQuestions,
      totalQuestions: testQuestions.length,
      currentQuestion: 1,
      currentQuestionIndex: 0
    });
    
    this.loadCurrentQuestion();
    this.updateProgress();
  },

  async loadLevel(levelId) {
    try {
      // 获取关卡详情
      const levelDetail = await API.getLevelDetail(levelId);
      
      // 获取题目列表
      const questions = await API.getQuestions(levelId);
      
      // 获取关卡进度
      const progress = await API.getProgress(levelId);
      
      this.setData({
        currentLevelId: levelId,
        questions,
        totalQuestions: levelDetail.total_questions || questions.length,
        currentQuestion: progress.current_question || 1,
        currentQuestionIndex: (progress.current_question || 1) - 1
      });
      
      this.loadCurrentQuestion();
      this.updateProgress();
      
    } catch (error) {
      console.error('加载关卡失败:', error);
      wx.showToast({
        title: '加载关卡失败',
        icon: 'none'
      });
    }
  },

  loadCurrentQuestion() {
    const { questions, currentQuestionIndex } = this.data;
    
    if (questions.length > 0 && currentQuestionIndex < questions.length) {
      this.setData({
        currentQuestionData: questions[currentQuestionIndex],
        selectedAnswer: '',
        answered: false,
        correctAnswer: '',
        explanation: '',
        audioUrl: '',
        answerStartTime: Date.now()
      });
    } else {
      // 关卡完成
      this.onLevelComplete();
    }
  },

  updateProgress() {
    const percentage = Math.round((this.data.currentQuestion / this.data.totalQuestions) * 100);
    this.setData({ progressPercentage: percentage });
  },

  async onOptionTap(e) {
    if (this.data.answered) return;
    
    const option = e.currentTarget.dataset.option;
    this.setData({ selectedAnswer: option });
    
    // 提交答案
    await this.submitAnswer(option);
  },

  async submitAnswer(userAnswer) {
    const answerTime = Math.round((Date.now() - this.data.answerStartTime) / 1000);
    
    try {
      const result = await API.submitAnswer({
        question_id: this.data.currentQuestionData.id,
        level_id: this.data.currentLevelId,
        user_answer: userAnswer,
        answer_time: answerTime
      });
      
      this.setData({
        answered: true,
        correctAnswer: result.correct_answer,
        explanation: result.explanation || ''
      });
      
      // 播放音效
      if (this.data.soundEnabled) {
        wx.playBackgroundAudio({
          dataUrl: result.is_correct ? '/assets/audios/correct.mp3' : '/assets/audios/wrong.mp3'
        });
      }
      
      // 如果答对了，显示解答音频按钮
      if (result.is_correct && this.data.currentQuestionData.audio_url) {
        this.setData({
          audioUrl: this.data.currentQuestionData.audio_url
        });
      }
      
    } catch (error) {
      console.error('提交答案失败:', error);
      wx.showToast({
        title: '提交失败',
        icon: 'none'
      });
    }
  },

  onNextQuestion() {
    if (!this.data.answered) return;
    
    const nextIndex = this.data.currentQuestionIndex + 1;
    const nextQuestion = this.data.currentQuestion + 1;
    
    this.setData({
      currentQuestionIndex: nextIndex,
      currentQuestion: nextQuestion
    });
    
    this.loadCurrentQuestion();
    this.updateProgress();
  },

  onLevelComplete() {
    wx.showModal({
      title: '关卡完成',
      content: '恭喜完成本关卡！是否继续下一关？',
      success: (res) => {
        if (res.confirm) {
          this.loadNextLevel();
        } else {
          this.onGoHome();
        }
      }
    });
  },

  async loadNextLevel() {
    const currentIndex = this.data.levels.findIndex(level => level.id === this.data.currentLevelId);
    const nextLevel = this.data.levels[currentIndex + 1];
    
    if (nextLevel) {
      await this.loadLevel(nextLevel.id);
    } else {
      wx.showToast({
        title: '已完成所有关卡',
        icon: 'success'
      });
      setTimeout(() => {
        this.onGoHome();
      }, 2000);
    }
  },

  onPlayAudio() {
    if (this.data.audioUrl) {
      wx.playBackgroundAudio({
        dataUrl: this.data.audioUrl,
        title: '解答音频'
      });
    }
  },

  onGoHome() {
    wx.navigateBack();
  },

  async onToggleSound() {
    const newSoundEnabled = !this.data.soundEnabled;
    this.setData({ soundEnabled: newSoundEnabled });
    
    try {
      await API.updateUserProfile({ sound_enabled: newSoundEnabled });
      app.globalData.userInfo.sound_enabled = newSoundEnabled;
    } catch (error) {
      console.error('更新音效设置失败:', error);
    }
  },

  onBindCode() {
    this.setData({ showCodeDialog: true });
  },

  onCodeInput(e) {
    this.setData({ activationCode: e.detail.value });
  },

  async onConfirmCode() {
    const code = this.data.activationCode.trim();
    if (!code) {
      wx.showToast({
        title: '请输入激活码',
        icon: 'none'
      });
      return;
    }
    
    try {
      await API.bindActivationCode(code);
      wx.showToast({
        title: '绑定成功',
        icon: 'success'
      });
      this.setData({ 
        showCodeDialog: false,
        activationCode: ''
      });
    } catch (error) {
      wx.showToast({
        title: error.message || '绑定失败',
        icon: 'none'
      });
    }
  },

  onCancelCode() {
    this.setData({ 
      showCodeDialog: false,
      activationCode: ''
    });
  },

  onSelectLevel() {
    this.setData({ 
      showLevelDialog: true,
      selectedLevelId: this.data.currentLevelId
    });
  },

  onLevelTap(e) {
    const levelId = e.currentTarget.dataset.levelId;
    this.setData({ selectedLevelId: levelId });
  },

  async onConfirmLevel() {
    if (this.data.selectedLevelId && this.data.selectedLevelId !== this.data.currentLevelId) {
      await this.loadLevel(this.data.selectedLevelId);
    }
    this.setData({ showLevelDialog: false });
  },

  onCancelLevel() {
    this.setData({ showLevelDialog: false });
  },

  onImageLoad() {
    // 图片加载成功处理
  },

  onImageError() {
    wx.showToast({
      title: '图片加载失败',
      icon: 'none'
    });
  }
});