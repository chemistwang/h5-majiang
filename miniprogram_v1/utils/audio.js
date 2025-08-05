// 音频播放工具类
const app = getApp();

class AudioManager {
  constructor() {
    this.audioContext = null;
    this.backgroundAudio = null;
    this.soundEffects = new Map();
    this.init();
  }

  init() {
    // 创建音频上下文
    this.audioContext = wx.createInnerAudioContext();
    this.backgroundAudio = wx.getBackgroundAudioManager();
    
    // 预加载音效
    this.preloadSounds();
  }

  preloadSounds() {
    const sounds = [
      { key: 'correct', url: '/assets/audios/correct.mp3' },
      { key: 'wrong', url: '/assets/audios/wrong.mp3' },
      { key: 'click', url: '/assets/audios/click.mp3' },
      { key: 'win', url: '/assets/audios/win.mp3' },
      { key: 'lose', url: '/assets/audios/lose.mp3' }
    ];

    sounds.forEach(sound => {
      const audio = wx.createInnerAudioContext();
      audio.src = sound.url;
      audio.volume = 0.5;
      this.soundEffects.set(sound.key, audio);
    });
  }

  // 播放音效
  playSound(soundKey, volume = 0.5) {
    if (!app.globalData.soundEnabled) return;

    const audio = this.soundEffects.get(soundKey);
    if (audio) {
      audio.volume = volume;
      audio.play();
    }
  }

  // 播放答题正确音效
  playCorrect() {
    this.playSound('correct', 0.7);
  }

  // 播放答题错误音效
  playWrong() {
    this.playSound('wrong', 0.6);
  }

  // 播放点击音效
  playClick() {
    this.playSound('click', 0.3);
  }

  // 播放胜利音效
  playWin() {
    this.playSound('win', 0.8);
  }

  // 播放失败音效
  playLose() {
    this.playSound('lose', 0.6);
  }

  // 播放解答音频
  playExplanation(audioUrl, title = '解答音频') {
    if (!app.globalData.soundEnabled) return;

    try {
      this.backgroundAudio.title = title;
      this.backgroundAudio.src = audioUrl;
      this.backgroundAudio.play();
    } catch (error) {
      console.error('播放解答音频失败:', error);
      wx.showToast({
        title: '音频播放失败',
        icon: 'none'
      });
    }
  }

  // 停止背景音频
  stopBackgroundAudio() {
    try {
      this.backgroundAudio.stop();
    } catch (error) {
      console.error('停止背景音频失败:', error);
    }
  }

  // 暂停背景音频
  pauseBackgroundAudio() {
    try {
      this.backgroundAudio.pause();
    } catch (error) {
      console.error('暂停背景音频失败:', error);
    }
  }

  // 设置音量
  setVolume(volume) {
    this.soundEffects.forEach(audio => {
      audio.volume = volume;
    });
  }

  // 销毁音频资源
  destroy() {
    this.soundEffects.forEach(audio => {
      audio.destroy();
    });
    this.soundEffects.clear();
    
    if (this.audioContext) {
      this.audioContext.destroy();
    }
  }
}

// 创建全局实例
const audioManager = new AudioManager();

module.exports = audioManager;