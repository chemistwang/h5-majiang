const API = require('../../utils/api');

Page({
  data: {
    questionId: null,
    currentQuestion: 1,
    totalQuestions: 1000,
    questionData: {
      title: '',
      image: '',
      prompt: '这手牌，应该打哪一张？',
      options: [
        { id: 'A', text: 'A', image: '' },
        { id: 'B', text: 'B', image: '' },
        { id: 'C', text: 'C', image: '' },
        { id: 'D', text: 'D', image: '' }
      ]
    },
    selectedAnswer: '',
    answered: false,
    correctAnswer: 'A',
    answerExplanation: '',
    answerImage: '',
    showQuestionPicker: false
  },

  onLoad(options) {
    const { questionId } = options;
    this.setData({
      questionId: parseInt(questionId) || 1,
      currentQuestion: parseInt(questionId) || 1
    });
    
    this.loadQuestion();
  },

  loadQuestion() {
    const questionNum = this.data.currentQuestion;
    
    wx.setNavigationBarTitle({
      title: `第${questionNum}题`
    });
    
    // 模拟题目数据
    const mockQuestionData = {
      title: `第${questionNum}题`,
      image: `/images/question-${questionNum}.png`,
      prompt: '这手牌，应该打哪一张？',
      options: [
        { id: 'A', text: 'A', image: `/images/option-${questionNum}-a.png` },
        { id: 'B', text: 'B', image: `/images/option-${questionNum}-b.png` },
        { id: 'C', text: 'C', image: `/images/option-${questionNum}-c.png` },
        { id: 'D', text: 'D', image: `/images/option-${questionNum}-d.png` }
      ]
    };
    
    this.setData({
      questionData: mockQuestionData,
      selectedAnswer: '',
      answered: false,
      answerExplanation: '',
      answerImage: ''
    });
  },

  onOptionTap(e) {
    if (this.data.answered) return;
    
    const option = e.currentTarget.dataset.option;
    this.setData({ 
      selectedAnswer: option,
      answered: true
    });
    
    // 显示答案
    this.showAnswer(option);
  },

  showAnswer(userAnswer) {
    const questionNum = this.data.currentQuestion;
    const correctAnswer = this.data.correctAnswer;
    
    this.setData({
      answerExplanation: `这道题的正确答案是${correctAnswer}。这是一道拆塔题目，需要根据手牌的情况选择最优的打出方式。`,
      answerImage: `/images/answer-${questionNum}-${correctAnswer.toLowerCase()}.png`
    });
  },

  onNextQuestion() {
    if (!this.data.answered) return;
    
    const nextQuestion = this.data.currentQuestion + 1;
    if (nextQuestion <= this.data.totalQuestions) {
      this.setData({
        currentQuestion: nextQuestion
      });
      this.loadQuestion();
    } else {
      wx.showToast({
        title: '已是最后一题',
        icon: 'none'
      });
    }
  },

  onPrevQuestion() {
    const prevQuestion = this.data.currentQuestion - 1;
    if (prevQuestion >= 1) {
      this.setData({
        currentQuestion: prevQuestion
      });
      this.loadQuestion();
    } else {
      wx.showToast({
        title: '已是第一题',
        icon: 'none'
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
      showQuestionPicker: false
    });
    this.loadQuestion();
  },

  onPlayAudio() {
    wx.showToast({
      title: '播放音频',
      icon: 'none'
    });
    // TODO: 实现音频播放功能
  },

  onGoHome() {
    wx.switchTab({
      url: '/pages/challenges/index'
    });
  }
});