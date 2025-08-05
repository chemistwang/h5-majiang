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
    showQuestionPicker: false,
    loading: false
  },

  onLoad(options) {
    const { questionId } = options;
    this.setData({
      questionId: parseInt(questionId) || 1,
      currentQuestion: parseInt(questionId) || 1
    });
    
    this.loadQuestion();
  },

  async loadQuestion() {
    const questionIndex = this.data.currentQuestion;
    
    wx.setNavigationBarTitle({
      title: `第${questionIndex}题`
    });
    
    this.setData({ loading: true });
    
    try {
      // 如果还没有获取题目列表，或者需要获取新的题目页
      if (!this.questionsList || this.questionsList.length === 0) {
        await this.loadQuestionsList();
      }
      
      // 从题目列表中获取当前题目
      const questionData = this.getQuestionByIndex(questionIndex);
      
      if (questionData) {
        const app = getApp();
        const baseUrl = app.globalData.baseUrl.replace('/api', ''); // 获取基础URL，去掉/api后缀
        
        // 转换API数据格式为页面所需格式
        const formattedQuestionData = {
          title: `第${questionIndex}题`,
          image: questionData.question_image_url ? `${baseUrl}/api/uploads/${questionData.question_image_url}` : `/images/question-${questionIndex}.png`,
          prompt: '这手牌，应该打哪一张？',
          options: [
            { id: 'A', text: 'A', image: questionData.option_a_image ? `${baseUrl}/api/uploads/${questionData.option_a_image}` : `/images/option-${questionIndex}-a.png` },
            { id: 'B', text: 'B', image: questionData.option_b_image ? `${baseUrl}/api/uploads/${questionData.option_b_image}` : `/images/option-${questionIndex}-b.png` },
            { id: 'C', text: 'C', image: questionData.option_c_image ? `${baseUrl}/api/uploads/${questionData.option_c_image}` : `/images/option-${questionIndex}-c.png` },
            { id: 'D', text: 'D', image: questionData.option_d_image ? `${baseUrl}/api/uploads/${questionData.option_d_image}` : `/images/option-${questionIndex}-d.png` }
          ]
        };
        
        this.setData({
          questionData: formattedQuestionData,
          correctAnswer: questionData.correct_answer || 'A',
          selectedAnswer: '',
          answered: false,
          answerExplanation: questionData.explanation || '',
          answerImage: questionData.audio_url ? `${baseUrl}/api/uploads/${questionData.audio_url}` : '',
          loading: false
        });
      } else {
        throw new Error('题目不存在');
      }
      
    } catch (error) {
      console.error('加载题目失败:', error);
      this.setData({ loading: false });
      
      // 如果API调用失败，使用模拟数据
      this.loadMockQuestion(questionIndex);
    }
  },

  async loadQuestionsList() {
    try {
      const response = await API.getQuestions({
        page: 1,
        limit: 1000 // 获取所有题目
      });

      this.questionsList = response.questions || [];
      this.setData({
        totalQuestions: response.total || this.questionsList.length
      });
    } catch (error) {
      console.error('获取题目列表失败:', error);
      this.questionsList = [];
      throw error;
    }
  },

  getQuestionByIndex(index) {
    if (!this.questionsList || this.questionsList.length === 0) {
      return null;
    }
    
    // 返回索引对应的题目（从1开始计数）
    return this.questionsList[index - 1] || null;
  },

  loadMockQuestion(questionId) {
    const mockQuestionData = {
      title: `第${questionId}题`,
      image: `/images/question-${questionId}.png`,
      prompt: '这手牌，应该打哪一张？',
      options: [
        { id: 'A', text: 'A', image: `/images/option-${questionId}-a.png` },
        { id: 'B', text: 'B', image: `/images/option-${questionId}-b.png` },
        { id: 'C', text: 'C', image: `/images/option-${questionId}-c.png` },
        { id: 'D', text: 'D', image: `/images/option-${questionId}-d.png` }
      ]
    };
    
    this.setData({
      questionData: mockQuestionData,
      correctAnswer: 'A',
      selectedAnswer: '',
      answered: false,
      answerExplanation: '',
      answerImage: ''
    });
  },

  async onOptionTap(e) {
    if (this.data.answered) return;
    
    const option = e.currentTarget.dataset.option;
    this.setData({ 
      selectedAnswer: option,
      answered: true
    });
    
    // 提交答案并获取结果
    await this.submitAnswer(option);
  },

  async submitAnswer(userAnswer) {
    try {
      const questionData = this.getQuestionByIndex(this.data.currentQuestion);
      if (!questionData) {
        throw new Error('题目数据不存在');
      }

      const result = await API.submitAnswer({
        question_id: questionData.id,
        user_answer: userAnswer,
        answer_time: Date.now() - this.answerStartTime || 0
      });
      
      const app = getApp();
      const baseUrl = app.globalData.baseUrl.replace('/api', '');
      
      this.setData({
        correctAnswer: result.correct_answer || questionData.correct_answer,
        answerExplanation: result.explanation || questionData.explanation || `这道题的正确答案是${questionData.correct_answer}。这是一道拆塔题目，需要根据手牌的情况选择最优的打出方式。`,
        answerImage: result.answer_image ? `${baseUrl}/api/uploads/${result.answer_image}` : (questionData.audio_url ? `${baseUrl}/api/uploads/${questionData.audio_url}` : '')
      });
      
    } catch (error) {
      console.error('提交答案失败:', error);
      // 如果API调用失败，使用默认答案显示逻辑
      this.showDefaultAnswer(userAnswer);
    }
  },

  showDefaultAnswer(userAnswer) {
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
        currentQuestion: nextQuestion,
        questionId: nextQuestion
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
        currentQuestion: prevQuestion,
        questionId: prevQuestion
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
      questionId: questionNum,
      showQuestionPicker: false
    });
    this.loadQuestion();
  },

  onPlayAudio() {
    // 播放题目相关的音频
    if (this.data.questionData.audio_url) {
      wx.playBackgroundAudio({
        dataUrl: this.data.questionData.audio_url,
        title: '题目解答音频'
      });
    } else {
      wx.showToast({
        title: '暂无音频',
        icon: 'none'
      });
    }
  },

  onGoHome() {
    wx.switchTab({
      url: '/pages/challenges/index'
    });
  },

  onShow() {
    // 记录答题开始时间
    this.answerStartTime = Date.now();
  }
});