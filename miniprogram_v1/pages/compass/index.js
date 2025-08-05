// compass.js
Page({
  data: {
    currentDirection: 0, // 当前指南针方向
    currentDirectionText: '北',
    fortuneDirection: '东南', // 今日财神方位
    fortuneAngle: 135, // 财神方位角度
    distanceToFortune: 0, // 与财神方位的距离
    distanceClass: 'far',
    distanceTip: '请转向财神方位',
    hasPermission: false,
    isCalibrating: false
  },

  onLoad() {
    this.initCompass();
    this.generateDailyFortune();
  },

  onShow() {
    this.startCompass();
  },

  onHide() {
    this.stopCompass();
  },

  onUnload() {
    this.stopCompass();
  },

  initCompass() {
    // 检查是否有定位权限
    wx.getSetting({
      success: (res) => {
        if (res.authSetting['scope.userLocation']) {
          this.setData({ hasPermission: true });
        }
      }
    });
  },

  generateDailyFortune() {
    const today = new Date();
    const day = today.getDate();
    const month = today.getMonth() + 1;
    
    // 根据日期生成财神方位
    const directions = [
      { name: '正东', angle: 90 },
      { name: '东南', angle: 135 },
      { name: '正南', angle: 180 },
      { name: '西南', angle: 225 },
      { name: '正西', angle: 270 },
      { name: '西北', angle: 315 },
      { name: '正北', angle: 0 },
      { name: '东北', angle: 45 }
    ];
    
    const seed = (day + month * 31) % directions.length;
    const fortune = directions[seed];
    
    this.setData({
      fortuneDirection: fortune.name,
      fortuneAngle: fortune.angle
    });
  },

  startCompass() {
    if (!this.data.hasPermission) {
      this.requestPermission();
      return;
    }

    wx.startCompass({
      success: () => {
        wx.onCompassChange(this.onCompassChange.bind(this));
      },
      fail: (err) => {
        console.error('启动指南针失败:', err);
        wx.showToast({
          title: '指南针启动失败',
          icon: 'none'
        });
      }
    });
  },

  stopCompass() {
    wx.stopCompass();
    wx.offCompassChange();
  },

  onCompassChange(res) {
    const direction = res.direction;
    this.setData({
      currentDirection: direction,
      currentDirectionText: this.getDirectionText(direction)
    });
    
    this.calculateDistanceToFortune(direction);
  },

  getDirectionText(angle) {
    const directions = [
      { name: '北', min: 337.5, max: 360 },
      { name: '北', min: 0, max: 22.5 },
      { name: '东北', min: 22.5, max: 67.5 },
      { name: '东', min: 67.5, max: 112.5 },
      { name: '东南', min: 112.5, max: 157.5 },
      { name: '南', min: 157.5, max: 202.5 },
      { name: '西南', min: 202.5, max: 247.5 },
      { name: '西', min: 247.5, max: 292.5 },
      { name: '西北', min: 292.5, max: 337.5 }
    ];
    
    for (let dir of directions) {
      if (angle >= dir.min && angle < dir.max) {
        return dir.name;
      }
    }
    return '北';
  },

  calculateDistanceToFortune(currentAngle) {
    const fortuneAngle = this.data.fortuneAngle;
    let distance = Math.abs(currentAngle - fortuneAngle);
    
    // 处理角度跨越360°的情况
    if (distance > 180) {
      distance = 360 - distance;
    }
    
    let distanceClass = 'far';
    let distanceTip = '请转向财神方位';
    
    if (distance <= 15) {
      distanceClass = 'perfect';
      distanceTip = '完美！正对财神方位';
    } else if (distance <= 30) {
      distanceClass = 'good';
      distanceTip = '很好！接近财神方位';
    } else if (distance <= 60) {
      distanceClass = 'ok';
      distanceTip = '不错！继续调整方向';
    }
    
    this.setData({
      distanceToFortune: Math.round(distance),
      distanceClass,
      distanceTip
    });
  },

  requestPermission() {
    wx.authorize({
      scope: 'scope.userLocation',
      success: () => {
        this.setData({ hasPermission: true });
        this.startCompass();
      },
      fail: () => {
        wx.showModal({
          title: '需要定位权限',
          content: '指南针功能需要访问您的位置信息，请在设置中开启定位权限',
          confirmText: '去设置',
          success: (res) => {
            if (res.confirm) {
              wx.openSetting();
            }
          }
        });
      }
    });
  },

  onCalibrate() {
    if (this.data.isCalibrating) return;
    
    this.setData({ isCalibrating: true });
    
    wx.showLoading({ title: '校准中...' });
    
    // 重启指南针进行校准
    this.stopCompass();
    
    setTimeout(() => {
      this.startCompass();
      this.setData({ isCalibrating: false });
      wx.hideLoading();
      wx.showToast({
        title: '校准完成',
        icon: 'success'
      });
    }, 2000);
  },

  onTogglePermission() {
    if (this.data.hasPermission) {
      wx.showToast({
        title: '已授权定位权限',
        icon: 'success'
      });
    } else {
      this.requestPermission();
    }
  }
});