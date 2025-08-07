Page({
  data: {
    tools: [
      {
        id: "red-mahjong",
        name: "红中麻将",
        icon: "/assets/icons/zhong.png",
        url: "/pages/question/index?category_id=2",
      },
      {
        id: "activation",
        name: "激活码",
        icon: "/assets/icons/active-code.png",
        url: "/pages/activation/index",
      },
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

  onToolTap(e) {
    const tool = e.currentTarget.dataset.tool;

    switch (tool.action) {
      case "updateLogin":
        this.handleUpdateLogin();
        break;
      default:
        if (tool.url) {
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

  handleUpdateLogin() {
    wx.showModal({
      title: "重新登录",
      content: "确认要重新加载小程序吗？",
      success: (res) => {
        if (res.confirm) {
          // 清除token，这样重新加载后会触发微信登录
          wx.removeStorageSync('token');
          wx.reLaunch({
            url: "/pages/challenges/index"
          });
        }
      },
    });
  },
});
