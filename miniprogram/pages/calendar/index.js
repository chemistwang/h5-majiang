// calendar.js
Page({
  data: {
    todayDate: '',
    todayLunar: '',
    calendarImageUrl: '',
    todayGood: '打麻将、聚友、娱乐',
    todayBad: '熬夜、贪心、冲动',
    luckyDirection: '东南方',
    todayTips: '今日手气不错，适合与朋友小聚打麻将，但要注意控制时间，适可而止。'
  },

  onLoad() {
    this.initCalendar();
  },

  initCalendar() {
    const today = new Date();
    
    // 格式化今日日期
    const year = today.getFullYear();
    const month = today.getMonth() + 1;
    const date = today.getDate();
    const weekDay = ['日', '一', '二', '三', '四', '五', '六'][today.getDay()];
    
    this.setData({
      todayDate: `${year}年${month}月${date}日 星期${weekDay}`,
      todayLunar: this.getLunarDate(today)
    });
    
    // 根据日期生成运势
    this.generateDailyFortune(today);
    
    // 设置日历图片（这里可以根据实际需要从后端获取）
    this.setData({
      calendarImageUrl: `/assets/images/calendar/${year}-${month.toString().padStart(2, '0')}.png`
    });
  },

  getLunarDate(date) {
    // 简化的农历转换，实际项目中应使用专业的农历转换库
    const lunarMonths = ['正月', '二月', '三月', '四月', '五月', '六月', 
                        '七月', '八月', '九月', '十月', '冬月', '腊月'];
    const lunarDays = ['初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
                      '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
                      '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十'];
    
    // 这里使用简化计算，实际应用中需要使用准确的农历算法
    const month = date.getMonth();
    const day = date.getDate();
    
    return `农历${lunarMonths[month]}${lunarDays[day - 1]}`;
  },

  generateDailyFortune(date) {
    const day = date.getDate();
    const month = date.getMonth() + 1;
    
    // 根据日期生成不同的运势内容
    const goodOptions = [
      '打麻将、聚友、娱乐',
      '切磋牌技、学习新招',
      '组局聚会、交流心得',
      '练习手法、总结经验',
      '休闲娱乐、放松心情'
    ];
    
    const badOptions = [
      '熬夜、贪心、冲动',
      '急躁、过度投入',
      '忽视家人、沉迷不返',
      '借贷、超支',
      '情绪化、意气用事'
    ];
    
    const directions = ['东南方', '西北方', '正东', '正西', '正南', '正北', '东北', '西南'];
    
    const tips = [
      '今日手气不错，适合与朋友小聚打麻将，但要注意控制时间，适可而止。',
      '今天思路清晰，是学习新牌技的好时机，可以多观察高手的打法。',
      '今日运势平稳，适合练习基础功夫，打好基本功比急于求成更重要。',
      '今天宜保持平常心，不要因为一时得失影响判断，稳扎稳打是关键。',
      '今日财运不错，但要记住小赌怡情，大赌伤身，适度娱乐最重要。'
    ];
    
    const seed = day + month * 31; // 简单的伪随机数
    
    this.setData({
      todayGood: goodOptions[seed % goodOptions.length],
      todayBad: badOptions[seed % badOptions.length],
      luckyDirection: directions[seed % directions.length],
      todayTips: tips[seed % tips.length]
    });
  },

  onRefresh() {
    wx.showLoading({ title: '刷新中...' });
    
    // 模拟刷新延迟
    setTimeout(() => {
      this.generateDailyFortune(new Date());
      wx.hideLoading();
      wx.showToast({
        title: '运势已刷新',
        icon: 'success'
      });
    }, 1000);
  },

  onShare() {
    const { todayDate, todayGood, luckyDirection } = this.data;
    
    wx.showShareMenu({
      withShareTicket: true,
      menus: ['shareAppMessage', 'shareTimeline']
    });
  },

  onShareAppMessage() {
    return {
      title: `今日麻将运势 - ${this.data.todayDate}`,
      desc: `宜：${this.data.todayGood}，幸运方位：${this.data.luckyDirection}`,
      path: '/pages/calendar/index'
    };
  },

  onShareTimeline() {
    return {
      title: `今日麻将运势 - ${this.data.todayDate}`,
      query: 'from=timeline'
    };
  },

  onImageLoad() {
    console.log('日历图片加载成功');
  },

  onImageError() {
    console.log('日历图片加载失败，使用默认图片');
    this.setData({
      calendarImageUrl: '/assets/images/default-calendar.png'
    });
  }
});