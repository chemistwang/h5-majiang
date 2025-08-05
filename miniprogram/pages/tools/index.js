Page({
  data: {
    tools: [
      {
        id: 'red-mahjong',
        name: '红中麻将',
        icon: '/images/red-mahjong-icon.png',
        url: '/pages/red-mahjong/index'
      },
      {
        id: 'activation',
        name: '激活码',
        icon: '/images/activation-icon.png', 
        url: '/pages/activation/index'
      },
      {
        id: 'update-login',
        name: '更新登录',
        icon: '/images/update-login-icon.png',
        action: 'updateLogin'
      }
    ]
  },

  onLoad() {
    // 页面加载
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: '更多工具'
    });
  },

  onToolTap(e) {
    const tool = e.currentTarget.dataset.tool;
    
    switch(tool.action) {
      case 'updateLogin':
        this.handleUpdateLogin();
        break;
      default:
        if (tool.url) {
          wx.navigateTo({
            url: tool.url
          });
        } else {
          wx.showToast({
            title: '功能开发中',
            icon: 'none'
          });
        }
        break;
    }
  },

  handleUpdateLogin() {
    wx.showModal({
      title: '更新登录',
      content: '确认要重新登录吗？',
      success: (res) => {
        if (res.confirm) {
          // 清除本地登录信息
          wx.clearStorageSync();
          
          wx.showToast({
            title: '已重新登录',
            icon: 'success'
          });
          
          // 可以跳转到登录页面或重新获取用户信息
          setTimeout(() => {
            wx.reLaunch({
              url: '/pages/challenges/index'
            });
          }, 1500);
        }
      }
    });
  }
});