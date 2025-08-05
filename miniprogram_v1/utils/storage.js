// 本地存储工具类
class Storage {
  // 设置存储
  static set(key, data) {
    try {
      const value = typeof data === 'object' ? JSON.stringify(data) : data;
      wx.setStorageSync(key, value);
      return true;
    } catch (error) {
      console.error('存储数据失败:', error);
      return false;
    }
  }

  // 获取存储
  static get(key, defaultValue = null) {
    try {
      const value = wx.getStorageSync(key);
      if (!value) return defaultValue;
      
      // 尝试解析JSON
      try {
        return JSON.parse(value);
      } catch {
        return value;
      }
    } catch (error) {
      console.error('获取存储数据失败:', error);
      return defaultValue;
    }
  }

  // 删除存储
  static remove(key) {
    try {
      wx.removeStorageSync(key);
      return true;
    } catch (error) {
      console.error('删除存储数据失败:', error);
      return false;
    }
  }

  // 清空存储
  static clear() {
    try {
      wx.clearStorageSync();
      return true;
    } catch (error) {
      console.error('清空存储失败:', error);
      return false;
    }
  }

  // 检查存储是否存在
  static has(key) {
    try {
      const value = wx.getStorageSync(key);
      return value !== '';
    } catch (error) {
      return false;
    }
  }

  // 获取存储大小
  static getSize() {
    try {
      const info = wx.getStorageInfoSync();
      return {
        keys: info.keys,
        currentSize: info.currentSize,
        limitSize: info.limitSize
      };
    } catch (error) {
      console.error('获取存储信息失败:', error);
      return null;
    }
  }

  // 用户相关存储
  static setUserToken(token) {
    return this.set('user_token', token);
  }

  static getUserToken() {
    return this.get('user_token');
  }

  static removeUserToken() {
    return this.remove('user_token');
  }

  static setUserInfo(userInfo) {
    return this.set('user_info', userInfo);
  }

  static getUserInfo() {
    return this.get('user_info');
  }

  // 设置相关存储
  static setSoundEnabled(enabled) {
    return this.set('sound_enabled', enabled);
  }

  static getSoundEnabled() {
    return this.get('sound_enabled', true);
  }

  static setFontSize(size) {
    return this.set('font_size', size);
  }

  static getFontSize() {
    return this.get('font_size', 'medium');
  }

  // 答题进度相关存储
  static setLevelProgress(levelId, progress) {
    return this.set(`level_progress_${levelId}`, progress);
  }

  static getLevelProgress(levelId) {
    return this.get(`level_progress_${levelId}`, {
      currentQuestion: 1,
      correctCount: 0,
      isCompleted: false
    });
  }

  static setQuestionCache(levelId, questions) {
    return this.set(`questions_cache_${levelId}`, {
      data: questions,
      timestamp: Date.now()
    });
  }

  static getQuestionCache(levelId, maxAge = 300000) { // 5分钟缓存
    const cache = this.get(`questions_cache_${levelId}`);
    if (!cache) return null;
    
    const now = Date.now();
    if (now - cache.timestamp > maxAge) {
      this.remove(`questions_cache_${levelId}`);
      return null;
    }
    
    return cache.data;
  }

  // 阅读进度相关存储
  static setReadingProgress(ebookId, progress) {
    return this.set(`reading_progress_${ebookId}`, progress);
  }

  static getReadingProgress(ebookId) {
    return this.get(`reading_progress_${ebookId}`, {
      page: 1,
      scrollTop: 0
    });
  }

  // 应用设置相关存储
  static setAppSettings(settings) {
    const currentSettings = this.getAppSettings();
    const newSettings = { ...currentSettings, ...settings };
    return this.set('app_settings', newSettings);
  }

  static getAppSettings() {
    return this.get('app_settings', {
      soundEnabled: true,
      fontSize: 'medium',
      autoNextQuestion: true,
      showExplanation: true,
      vibrationEnabled: true
    });
  }

  // 统计数据相关存储
  static setDailyStats(date, stats) {
    return this.set(`daily_stats_${date}`, stats);
  }

  static getDailyStats(date) {
    return this.get(`daily_stats_${date}`, {
      questionsAnswered: 0,
      correctAnswers: 0,
      timeSpent: 0,
      levelsCompleted: 0
    });
  }

  // 错题本地缓存
  static setMistakesCache(categoryId, mistakes) {
    return this.set(`mistakes_cache_${categoryId}`, {
      data: mistakes,
      timestamp: Date.now()
    });
  }

  static getMistakesCache(categoryId, maxAge = 600000) { // 10分钟缓存
    const cache = this.get(`mistakes_cache_${categoryId}`);
    if (!cache) return null;
    
    const now = Date.now();
    if (now - cache.timestamp > maxAge) {
      this.remove(`mistakes_cache_${categoryId}`);
      return null;
    }
    
    return cache.data;
  }
}

module.exports = Storage;