// videos.js
const API = require('../../utils/api');

Page({
  data: {
    videos: []
  },

  onLoad() {
    this.loadVideos();
  },

  async loadVideos() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      const videos = await API.getVideos();
      this.setData({ videos });
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载视频失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  onVideoTap(e) {
    const video = e.currentTarget.dataset.video;
    this.playVideo(video);
  },

  onWatchTap(e) {
    e.stopPropagation();
    const video = e.currentTarget.dataset.video;
    this.playVideo(video);
  },

  playVideo(video) {
    if (!video.video_url) {
      wx.showToast({
        title: '视频链接不可用',
        icon: 'none'
      });
      return;
    }

    // 判断是否为外部链接
    if (video.video_url.startsWith('http')) {
      // 跳转到外部链接
      wx.showModal({
        title: '提示',
        content: '将跳转到外部播放器观看视频',
        success: (res) => {
          if (res.confirm) {
            // 复制链接到剪贴板
            wx.setClipboardData({
              data: video.video_url,
              success: () => {
                wx.showToast({
                  title: '链接已复制',
                  icon: 'success'
                });
              }
            });
          }
        }
      });
    } else {
      // 使用小程序内置视频播放器
      wx.navigateTo({
        url: `/pages/video-player/index?url=${encodeURIComponent(video.video_url)}&title=${encodeURIComponent(video.title)}`
      });
    }
  },

  formatDuration(seconds) {
    if (!seconds) return '';
    
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    
    return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
  }
});