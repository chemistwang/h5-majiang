Page({
  data: {
    tools: [
      {
        id: "red-mahjong",
        name: "红中麻将",
        icon: "/assets/icons/zhong.png",
        url: "/pages/question/index?category_id=2",
      },
      // {
      //   id: "activation",
      //   name: "激活码",
      //   icon: "/assets/icons/active-code.png",
      //   url: "/pages/activation/index",
      // },
      {
        id: "update-login",
        name: "重新登录",
        icon: "/assets/icons/login.png",
        action: "updateLogin",
      },
    ],
  },

  onLoad() {
    // 页面加载
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: "更多工具",
    });
  },

  async onToolTap(e) {
    const tool = e.currentTarget.dataset.tool;

    switch (tool.action) {
      case "updateLogin":
        this.handleUpdateLogin();
        break;
      default:
        // 特殊处理红中麻将
        if (tool.id === "red-mahjong") {
          await this.handleRedMahjongTap(tool);
        } else if (tool.url) {
          wx.navigateTo({
            url: tool.url,
          });
        } else {
          wx.showToast({
            title: "功能开发中",
            icon: "none",
          });
        }
        break;
    }
  },

  // 处理红中麻将点击
  async handleRedMahjongTap(tool) {
    try {
      wx.showLoading({
        title: "检查题库...",
        mask: true,
      });

      // 检查红中麻将题库是否有题目
      const API = require("../../utils/api");
      const questions = await API.getQuestions({
        category_id: 2,
        limit: 1, // 只需要检查是否有题目，获取1条即可
      });

      wx.hideLoading();

      if (questions && questions.questions && questions.questions.length > 0) {
        // 有题目，正常跳转
        wx.navigateTo({
          url: tool.url,
        });
      } else {
        // 没有题目，显示提示
        wx.showModal({
          title: "暂无题目",
          content: "红中麻将题库暂时没有题目，请联系管理员添加题目后再试。",
          showCancel: false,
          confirmText: "知道了",
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error("检查红中麻将题库失败:", error);
      wx.showModal({
        title: "无法连接",
        content: "网络连接异常，无法检查题库状态，请检查网络后重试。",
        showCancel: false,
        confirmText: "知道了",
      });
    }
  },

  handleUpdateLogin() {
    wx.showModal({
      title: "重新登录",
      content: "确认要重新加载小程序吗？",
      success: (res) => {
        if (res.confirm) {
          // 清除token，这样重新加载后会触发微信登录
          wx.removeStorageSync("token");
          wx.reLaunch({
            url: "/pages/challenges/index",
          });
        }
      },
    });
  },
});
