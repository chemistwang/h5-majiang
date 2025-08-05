Page({
  data: {
    userInfo: {
      id: '12005',
      type: '普通用户',
      expireDate: '未授权'
    },
    showDialog: false,
    activationCode: ''
  },

  onLoad() {
    this.getUserInfo();
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: '激活码'
    });
  },

  getUserInfo() {
    // 从本地存储或API获取用户信息
    // 这里使用模拟数据
    const userInfo = wx.getStorageSync('userInfo') || this.data.userInfo;
    this.setData({ userInfo });
  },

  onBindActivationCode() {
    this.setData({
      showDialog: true,
      activationCode: ''
    });
  },

  onDialogClose() {
    this.setData({ showDialog: false });
  },

  onInputChange(e) {
    this.setData({
      activationCode: e.detail.value
    });
  },

  async onConfirmActivation() {
    const { activationCode } = this.data;
    
    if (!activationCode.trim()) {
      wx.showToast({
        title: '请输入激活码',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '验证中...' });
      
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      wx.hideLoading();
      
      // 模拟激活成功
      if (activationCode === '123456') {
        this.setData({
          showDialog: false,
          'userInfo.type': 'VIP用户',
          'userInfo.expireDate': '2024-12-31'
        });
        
        wx.showToast({
          title: '激活成功',
          icon: 'success'
        });
      } else {
        wx.showToast({
          title: '激活码无效',
          icon: 'none'
        });
      }
    } catch (error) {
      wx.hideLoading();
      wx.showToast({
        title: '激活失败',
        icon: 'none'
      });
    }
  },

  onContactUs() {
    wx.showModal({
      title: '联系我们',
      content: '客服微信：mahjong_service\n客服QQ：12345678',
      showCancel: false,
      confirmText: '知道了'
    });
  }
});