// app.js
App({
  onLaunch() {
    // 初始化TDesign
    wx.cloud.init();

    // 自动调用微信登录
    this.autoLogin();
  },

  globalData: {
    userInfo: null,
    isLoggedIn: false,
    soundEnabled: true,
    // baseUrl: "http://localhost:3000/api",
    // baseUrl: "http://106.15.52.144/api",
    // baseUrl: "http://192.168.5.102:3000/api",
    baseUrl: "https://www.chemputer.top/api",
  },

  // 自动微信登录
  autoLogin() {
    console.log("🚀 小程序启动，开始自动登录流程...");

    // 先检查本地是否有token
    const token = wx.getStorageSync("token");
    if (token) {
      console.log("📱 发现本地token，验证登录状态...");
      this.globalData.isLoggedIn = true;
      this.getUserInfo();
      return;
    }

    // 没有token，调用微信登录
    console.log("🔑 本地无token，调用微信登录...");
    wx.login({
      success: (res) => {
        if (res.code) {
          console.log("✅ 微信登录码获取成功:", res.code);
          // 发起网络请求到后端
          this.loginWithWechatCode(res.code);
        } else {
          console.error("❌ 微信登录失败:", res.errMsg);
          // 登录失败，但不影响小程序正常使用
          this.globalData.isLoggedIn = false;
        }
      },
      fail: (err) => {
        console.error("❌ wx.login调用失败:", err);
        this.globalData.isLoggedIn = false;
      },
    });
  },

  // 使用微信code登录后端
  async loginWithWechatCode(code) {
    try {
      console.log("📡 正在向后端发送登录请求...");
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: `${this.globalData.baseUrl}/wx/wechat-login`,
          method: "POST",
          data: { code },
          success: resolve,
          fail: reject,
        });
      });

      console.log("🔄 后端登录响应:", response);

      if (response.data && response.data.code === 200) {
        // 登录成功，保存token
        const loginData = response.data.data;
        wx.setStorageSync("token", loginData.token);

        this.globalData.isLoggedIn = true;
        this.globalData.userInfo = loginData.user;

        console.log("🎉 自动登录成功！用户信息:", {
          userId: loginData.user.id,
          nickname: loginData.user.nickname || "未设置",
          userIdNumber: loginData.user.user_id,
        });

        // 打印完整登录数据到控制台
        this.printLoginData(loginData, code);
      } else {
        console.warn("⚠️ 后端登录失败:", response.data?.message || "未知错误");
        this.globalData.isLoggedIn = false;
      }
    } catch (error) {
      console.error("❌ 登录网络请求失败:", error);
      this.globalData.isLoggedIn = false;
    }
  },

  // 打印登录数据详情
  printLoginData(loginData, wechatCode) {
    console.log("\n======== 📊 小程序自动登录数据详情 ========");
    console.log("登录时间:", new Date().toLocaleString("zh-CN"));
    console.log("微信登录码:", wechatCode);
    console.log("JWT令牌:", loginData.token);
    console.log("用户信息:");
    console.log("  - ID:", loginData.user.id);
    console.log("  - 用户编号:", loginData.user.user_id);
    console.log("  - 昵称:", loginData.user.nickname || "未设置");
    console.log("  - 头像:", loginData.user.avatar_url || "未设置");
    console.log("  - 微信OpenID:", loginData.user.openid);
    console.log("  - 激活码:", loginData.user.activation_code || "未设置");
    console.log("  - 创建时间:", loginData.user.created_at);
    console.log("  - 更新时间:", loginData.user.updated_at);
    console.log("完整数据对象:", loginData);
    console.log("==========================================\n");
  },

  checkLoginStatus() {
    const token = wx.getStorageSync("token");
    if (token) {
      this.globalData.isLoggedIn = true;
      this.getUserInfo();
    }
  },

  getUserInfo() {
    wx.request({
      url: `${this.globalData.baseUrl}/user/profile`,
      header: {
        Authorization: `Bearer ${wx.getStorageSync("token")}`,
      },
      success: (res) => {
        if (res.data.code === 200) {
          this.globalData.userInfo = res.data.data;
        }
      },
    });
  },

  login(code) {
    return new Promise((resolve, reject) => {
      console.log("📱 手动登录请求，微信码:", code);
      wx.request({
        url: `${this.globalData.baseUrl}/auth/wechat-login`,
        method: "POST",
        data: { code },
        success: (res) => {
          console.log("📡 手动登录响应:", res);
          if (res.data.code === 200) {
            wx.setStorageSync("token", res.data.data.token);
            this.globalData.isLoggedIn = true;
            this.globalData.userInfo = res.data.data.user;

            // 打印手动登录的数据
            console.log("🎯 手动登录成功，数据详情:");
            this.printLoginData(res.data.data, code);

            resolve(res.data.data);
          } else {
            console.warn("⚠️ 手动登录失败:", res.data.message);
            reject(res.data.message);
          }
        },
        fail: (error) => {
          console.error("❌ 手动登录网络错误:", error);
          reject(error);
        },
      });
    });
  },
});
