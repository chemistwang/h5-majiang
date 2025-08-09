Page({
  data: {
    userInfo: {
      id: "未登录",
      user_id: null,
      nickname: "未设置",
      type: "普通用户",
      expireDate: "未授权",
      activation_code: null,
    },
    showDialog: false,
    activationCode: "",
    isLoggedIn: false,
  },

  onLoad() {
    this.loadUserInfoAndActivation();
  },

  onShow() {
    wx.setNavigationBarTitle({
      title: "激活码",
    });
    // 每次显示页面时刷新用户信息和激活码
    this.loadUserInfoAndActivation();
  },

  // 加载用户信息和激活码
  async loadUserInfoAndActivation() {
    try {
      // 先获取基本用户信息
      await this.getUserInfo();
      
      // 如果用户已登录，自动获取激活码
      if (this.data.isLoggedIn && this.data.userInfo && this.data.userInfo.user_id) {
        await this.fetchActivationCode();
      }
    } catch (error) {
      console.error("加载用户信息和激活码失败:", error);
    }
  },

  // 获取激活码的独立方法
  async fetchActivationCode() {
    const userInfo = this.data.userInfo;
    if (!userInfo || !userInfo.user_id) {
      console.log("⚠️ 无法获取激活码：用户信息不完整");
      return;
    }

    try {
      console.log("🔄 自动获取激活码:", userInfo.user_id);
      
      const API = require('../../utils/api');
      const activationResult = await API.getActivationCode(userInfo.user_id);
      
      console.log("📡 激活码接口响应:", activationResult);
      
      // 更新页面显示的激活码信息
      if (activationResult.has_activation_code) {
        this.setData({
          "userInfo.activation_code": activationResult.activation_code,
          "userInfo.type": "VIP用户",
          "userInfo.expireDate": "长期有效"
        });
        
        console.log("✅ 激活码已更新:", activationResult.activation_code);
      } else {
        // 没有激活码时的处理
        this.setData({
          "userInfo.activation_code": null,
          "userInfo.type": "普通用户",
          "userInfo.expireDate": "未授权"
        });
        
        console.log("⚠️ 用户暂无激活码");
      }
    } catch (error) {
      console.error("获取激活码失败:", error);
      // 静默处理错误，不显示错误提示，保持用户体验流畅
    }
  },

  async getUserInfo() {
    const app = getApp();
    console.log("🔍 激活码页面获取用户信息:", {
      isLoggedIn: app.globalData.isLoggedIn,
      userInfo: app.globalData.userInfo,
    });

    if (app.globalData.isLoggedIn && app.globalData.userInfo) {
      // 先从全局状态获取基本信息
      const globalUserInfo = app.globalData.userInfo;
      let userInfo = {
        id: globalUserInfo.user_id || globalUserInfo.id || "未设置",
        user_id: globalUserInfo.user_id,
        database_id: globalUserInfo.id,
        nickname: globalUserInfo.nickname || "未设置",
        openid: globalUserInfo.openid,
        type: globalUserInfo.activation_code ? "VIP用户" : "普通用户",
        expireDate: globalUserInfo.activation_code ? "长期有效" : "未授权",
        activation_code: globalUserInfo.activation_code,
        avatar_url: globalUserInfo.avatar_url,
      };

      // 从服务器获取最新的用户信息，特别是激活码状态
      try {
        console.log("🔄 从服务器刷新用户信息...");
        const token = wx.getStorageSync('token');
        if (token) {
          const response = await new Promise((resolve, reject) => {
            wx.request({
              url: `${app.globalData.baseUrl}/user/profile`,
              method: 'GET',
              header: {
                'Authorization': `Bearer ${token}`,
              },
              success: resolve,
              fail: reject
            });
          });

          if (response.data && response.data.code === 200) {
            const serverUserInfo = response.data.data;
            console.log("✅ 服务器用户信息:", serverUserInfo);
            
            // 更新用户信息，特别关注激活码状态
            userInfo = {
              id: serverUserInfo.user_id || serverUserInfo.id || "未设置",
              user_id: serverUserInfo.user_id,
              database_id: serverUserInfo.id,
              nickname: serverUserInfo.nickname || "未设置",
              openid: serverUserInfo.openid,
              type: serverUserInfo.activation_code ? "VIP用户" : "普通用户",
              expireDate: serverUserInfo.activation_code ? "长期有效" : "未授权",
              activation_code: serverUserInfo.activation_code,
              avatar_url: serverUserInfo.avatar_url,
              sound_enabled: serverUserInfo.sound_enabled,
              created_at: serverUserInfo.created_at,
              updated_at: serverUserInfo.updated_at
            };

            // 更新全局状态
            app.globalData.userInfo = serverUserInfo;
            
            // 检查激活码状态是否有变化
            if (globalUserInfo.activation_code !== serverUserInfo.activation_code) {
              console.log("🆕 激活码状态已更新:", {
                原有激活码: globalUserInfo.activation_code || '无',
                最新激活码: serverUserInfo.activation_code || '无'
              });
              
              // 如果有新的激活码，显示提示
              if (!globalUserInfo.activation_code && serverUserInfo.activation_code) {
                wx.showToast({
                  title: `已获得激活码：${serverUserInfo.activation_code}`,
                  icon: 'success',
                  duration: 3000
                });
              }
            }
          }
        }
      } catch (error) {
        console.warn("⚠️ 获取服务器用户信息失败:", error);
        // 使用本地信息继续
      }

      this.setData({
        userInfo,
        isLoggedIn: true,
      });

      console.log("✅ 激活码页面用户信息更新:", {
        显示ID: userInfo.id,
        数据库ID: userInfo.database_id,
        昵称: userInfo.nickname,
        用户类型: userInfo.type,
        激活状态: userInfo.expireDate,
        激活码: userInfo.activation_code
      });
    } else {
      // 未登录状态
      console.log("⚠️ 用户未登录，显示默认信息");
      this.setData({
        userInfo: {
          id: "未登录",
          user_id: null,
          nickname: "未登录",
          type: "请先登录",
          expireDate: "未授权",
          activation_code: null,
        },
        isLoggedIn: false,
      });
    }
  },


  // 刷新用户状态
  async onRefresh() {
    if (!this.data.isLoggedIn) {
      wx.showToast({
        title: "请先登录",
        icon: "none",
      });
      return;
    }

    console.log("🔄 用户主动刷新激活码状态...");
    wx.showLoading({
      title: '刷新中...',
      mask: true
    });

    try {
      await this.loadUserInfoAndActivation();
      
      wx.hideLoading();
      wx.showToast({
        title: '刷新完成',
        icon: 'success',
        duration: 1500
      });
    } catch (error) {
      wx.hideLoading();
      console.error("❌ 刷新失败:", error);
      wx.showToast({
        title: '刷新失败，请重试',
        icon: 'none',
        duration: 2000
      });
    }
  },

  onBindActivationCode() {
    if (!this.data.isLoggedIn) {
      wx.showModal({
        title: "提示",
        content: "请先登录后再绑定激活码",
        showCancel: false,
        confirmText: "知道了",
      });
      return;
    }

    this.setData({
      showDialog: true,
      activationCode: "",
    });
  },

  onDialogClose() {
    this.setData({ showDialog: false });
  },

  onInputChange(e) {
    this.setData({
      activationCode: e.detail.value,
    });
  },

  async onConfirmActivation() {
    const { activationCode, isLoggedIn } = this.data;

    if (!isLoggedIn) {
      wx.showToast({
        title: "请先登录",
        icon: "none",
      });
      return;
    }

    if (!activationCode.trim()) {
      wx.showToast({
        title: "请输入激活码",
        icon: "none",
      });
      return;
    }

    try {
      wx.showLoading({ title: "验证激活码中..." });

      const token = wx.getStorageSync("token");
      console.log("🔑 正在绑定激活码:", activationCode);

      // 调用后端API绑定激活码
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${getApp().globalData.baseUrl}/user/activation`,
          method: "POST",
          header: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          data: {
            activation_code: activationCode,
          },
          success: resolve,
          fail: reject,
        });
      });

      wx.hideLoading();
      console.log("📡 激活码绑定响应:", response);

      if (response.data && response.data.code === 200) {
        // 激活成功，更新用户信息
        this.setData({
          showDialog: false,
          "userInfo.type": "VIP用户",
          "userInfo.expireDate": "长期有效",
          "userInfo.activation_code": activationCode,
        });

        // 更新全局用户信息
        const app = getApp();
        if (app.globalData.userInfo) {
          app.globalData.userInfo.activation_code = activationCode;
        }

        wx.showToast({
          title: "激活成功！",
          icon: "success",
          duration: 2000,
        });

        console.log("🎉 激活码绑定成功:", {
          激活码: activationCode,
          用户类型: "VIP用户",
          状态: "长期有效",
        });
      } else {
        const errorMsg = response.data?.message || "激活码无效";
        console.warn("⚠️ 激活码绑定失败:", errorMsg);
        wx.showToast({
          title: errorMsg,
          icon: "none",
          duration: 3000,
        });
      }
    } catch (error) {
      wx.hideLoading();
      console.error("❌ 激活码绑定网络错误:", error);
      wx.showToast({
        title: "网络错误，请重试",
        icon: "none",
        duration: 3000,
      });
    }
  },

  onContactUs() {
    wx.showModal({
      title: "联系我们",
      content: "客服微信：mahjong_service\n客服QQ：12345678",
      showCancel: false,
      confirmText: "知道了",
    });
  },
});
