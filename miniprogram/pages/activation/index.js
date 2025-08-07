Page({
  data: {
    userInfo: {
      id: '未登录',
      user_id: null,
      nickname: '未设置',
      type: '普通用户',
      expireDate: '未授权',
      activation_code: null
    },
    showDialog: false,
    activationCode: '',
    isLoggedIn: false
  },

  onLoad() {
    this.getUserInfo();
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: '激活码'
    });
    // 每次显示页面时刷新用户信息
    this.getUserInfo();
  },

  getUserInfo() {
    const app = getApp();
    console.log('🔍 激活码页面获取用户信息:', {
      isLoggedIn: app.globalData.isLoggedIn,
      userInfo: app.globalData.userInfo
    });

    if (app.globalData.isLoggedIn && app.globalData.userInfo) {
      // 从全局状态获取真实用户信息
      const globalUserInfo = app.globalData.userInfo;
      const userInfo = {
        id: globalUserInfo.user_id || globalUserInfo.id || '未设置',
        user_id: globalUserInfo.user_id,
        database_id: globalUserInfo.id,
        nickname: globalUserInfo.nickname || '未设置',
        openid: globalUserInfo.openid,
        type: globalUserInfo.activation_code ? 'VIP用户' : '普通用户',
        expireDate: globalUserInfo.activation_code ? '长期有效' : '未授权',
        activation_code: globalUserInfo.activation_code,
        avatar_url: globalUserInfo.avatar_url,
        sound_enabled: globalUserInfo.sound_enabled
      };
      
      this.setData({ 
        userInfo,
        isLoggedIn: true
      });

      console.log('✅ 激活码页面用户信息更新:', {
        显示ID: userInfo.id,
        数据库ID: userInfo.database_id,
        昵称: userInfo.nickname,
        用户类型: userInfo.type,
        激活状态: userInfo.expireDate
      });
    } else {
      // 未登录状态
      console.log('⚠️ 用户未登录，显示默认信息');
      this.setData({
        userInfo: {
          id: '未登录',
          user_id: null,
          nickname: '未登录',
          type: '请先登录',
          expireDate: '未授权',
          activation_code: null
        },
        isLoggedIn: false
      });
    }
  },

  onBindActivationCode() {
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: '提示',
        content: '请先登录后再绑定激活码',
        showCancel: false,
        confirmText: '知道了'
      });
      return;
    }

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
    const { activationCode, isLoggedIn } = this.data;
    
    if (!isLoggedIn) {
      wx.showToast({
        title: '请先登录',
        icon: 'none'
      });
      return;
    }

    if (!activationCode.trim()) {
      wx.showToast({
        title: '请输入激活码',
        icon: 'none'
      });
      return;
    }

    try {
      wx.showLoading({ title: '验证激活码中...' });
      
      const token = wx.getStorageSync('token');
      console.log('🔑 正在绑定激活码:', activationCode);
      
      // 调用后端API绑定激活码
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${getApp().globalData.baseUrl}/user/activation`,
          method: 'POST',
          header: {
            'Authorization': `Bearer ${token}`,
            'Content-Type': 'application/json'
          },
          data: {
            activation_code: activationCode
          },
          success: resolve,
          fail: reject
        });
      });

      wx.hideLoading();
      console.log('📡 激活码绑定响应:', response);
      
      if (response.data && response.data.code === 200) {
        // 激活成功，更新用户信息
        this.setData({
          showDialog: false,
          'userInfo.type': 'VIP用户',
          'userInfo.expireDate': '长期有效',
          'userInfo.activation_code': activationCode
        });
        
        // 更新全局用户信息
        const app = getApp();
        if (app.globalData.userInfo) {
          app.globalData.userInfo.activation_code = activationCode;
        }
        
        wx.showToast({
          title: '激活成功！',
          icon: 'success',
          duration: 2000
        });

        console.log('🎉 激活码绑定成功:', {
          激活码: activationCode,
          用户类型: 'VIP用户',
          状态: '长期有效'
        });
        
      } else {
        const errorMsg = response.data?.message || '激活码无效';
        console.warn('⚠️ 激活码绑定失败:', errorMsg);
        wx.showToast({
          title: errorMsg,
          icon: 'none',
          duration: 3000
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error('❌ 激活码绑定网络错误:', error);
      wx.showToast({
        title: '网络错误，请重试',
        icon: 'none',
        duration: 3000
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