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
    questions: [],
    currentPage: 1,
    hasMore: true,
    loading: false,
    totalCount: 0,
    error: false,
    errorMessage: "",
    // 会员功能相关
    showLockOverlay: false,
    freeLimit: 10,
    isVip: false,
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
      // 获取用户信息用于会员检查
      const app = getApp();
      let userId = app.globalData.userInfo?.user_id || "";

      // 如果没有用户信息，先进行微信登录
      if (!userId) {
        await new Promise((resolve) => {
          wx.login({
            success: (res) => {
              if (res.code) {
                console.log("获取到微信登录码:", res.code);
                // 同步调用登录接口
                wx.request({
                  url: `${app.globalData.baseUrl}/wx/wechat-login`,
                  method: "POST",
                  data: { code: res.code },
                  success: (loginRes) => {
                    console.log("登录响应:", loginRes);
                    if (loginRes.data && loginRes.data.code === 200) {
                      const loginData = loginRes.data.data;
                      wx.setStorageSync("token", loginData.token);
                      app.globalData.isLoggedIn = true;
                      app.globalData.userInfo = loginData.user;
                      userId = loginData.user.user_id;
                      console.log("登录成功，获取到用户信息:", {
                        userId: userId,
                      });
                      resolve();
                    } else {
                      console.warn("登录失败:", loginRes.data?.message);
                      resolve();
                    }
                  },
                  fail: (error) => {
                    console.error("登录请求失败:", error);
                    resolve();
                  },
                });
              } else {
                console.error("获取微信登录码失败:", res.errMsg);
                resolve();
              }
            },
            fail: (error) => {
              console.error("wx.login调用失败:", error);
              resolve();
            },
          });
        });
      }

      console.log("准备调用API，用户信息:", {
        userId: userId,
      });

      // 调用API获取题目列表
      const response = await API.getQuestions({
        page: this.data.currentPage,
        limit: 10,
        category_id: 1,
        user_id: userId,
      });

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

      // 计算VIP状态和免费限制
      const lockedQuestions = formattedQuestions.filter((q) => q.is_locked);
      const unlockedQuestions = formattedQuestions.filter((q) => !q.is_locked);
      const freeLimit = unlockedQuestions.length;

      this.setData({
        questions: [...this.data.questions, ...formattedQuestions],
        currentPage: this.data.currentPage + 1,
        totalCount: response.pagination.total || 0,
        hasMore:
          (response.questions || []).length === 10 &&
          this.data.questions.length + formattedQuestions.length <
            (response.total || 0),
        loading: false,
        freeLimit: freeLimit,
        isVip: lockedQuestions.length === 0,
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

    // 检查题目是否被锁定
    if (questionData.is_locked) {
      this.showVipPrompt();
      return;
    }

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

  // 显示会员提示
  showVipPrompt() {
    this.setData({
      showLockOverlay: true,
    });
  },

  // 关闭锁定遮罩层
  onCloseLockOverlay() {
    this.setData({
      showLockOverlay: false,
    });
  },

  // 跳转到激活码页面
  onGoToActivation() {
    this.setData({
      showLockOverlay: false,
    });

    // 跳转到激活码页面
    wx.navigateTo({
      url: "/pages/activation/index",
    });
  },
});
