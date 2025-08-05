// ebook.js
const API = require('../../utils/api');

Page({
  data: {
    type: '',
    ebooks: [],
    selectedEbook: null,
    currentPage: 1,
    fontSize: 'medium', // small, medium, large
    scrollTop: 0
  },

  onLoad(options) {
    const { type } = options;
    this.setData({ type });
    
    // 设置导航标题
    const titles = {
      'basic_formula': '基础口诀',
      'formula_detail': '口诀详情'
    };
    
    wx.setNavigationBarTitle({
      title: titles[type] || '电子书'
    });
    
    this.loadEbooks();
  },

  async loadEbooks() {
    wx.showLoading({ title: '加载中...' });
    
    try {
      const ebooks = await API.getEbooks(this.data.type);
      this.setData({ ebooks });
      
      // 如果只有一本书，直接打开
      if (ebooks.length === 1) {
        this.setData({ selectedEbook: ebooks[0] });
      }
      
      wx.hideLoading();
    } catch (error) {
      wx.hideLoading();
      console.error('加载电子书失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  onEbookTap(e) {
    const ebook = e.currentTarget.dataset.ebook;
    this.openEbook(ebook);
  },

  onReadTap(e) {
    e.stopPropagation();
    const ebook = e.currentTarget.dataset.ebook;
    this.openEbook(ebook);
  },

  openEbook(ebook) {
    this.setData({
      selectedEbook: ebook,
      currentPage: 1,
      scrollTop: 0
    });
    
    // 记录阅读进度
    this.saveReadingProgress(ebook.id, 1);
  },

  onBackToList() {
    this.setData({
      selectedEbook: null,
      currentPage: 1,
      scrollTop: 0
    });
  },

  onFontSizeToggle() {
    const sizes = ['small', 'medium', 'large'];
    const currentIndex = sizes.indexOf(this.data.fontSize);
    const nextIndex = (currentIndex + 1) % sizes.length;
    
    this.setData({ fontSize: sizes[nextIndex] });
    
    // 保存字体大小偏好
    wx.setStorageSync('ebook_font_size', sizes[nextIndex]);
  },

  onPrevPage() {
    if (this.data.currentPage > 1) {
      const newPage = this.data.currentPage - 1;
      this.setData({
        currentPage: newPage,
        scrollTop: 0
      });
      
      this.saveReadingProgress(this.data.selectedEbook.id, newPage);
    }
  },

  onNextPage() {
    if (this.data.currentPage < this.data.selectedEbook.page_count) {
      const newPage = this.data.currentPage + 1;
      this.setData({
        currentPage: newPage,
        scrollTop: 0
      });
      
      this.saveReadingProgress(this.data.selectedEbook.id, newPage);
    }
  },

  onScroll(e) {
    // 记录滚动位置，用于保存阅读进度
    this.setData({ scrollTop: e.detail.scrollTop });
  },

  saveReadingProgress(ebookId, page) {
    // 保存阅读进度到本地存储
    const progressKey = `ebook_progress_${ebookId}`;
    const progress = {
      page: page,
      timestamp: Date.now(),
      scrollTop: this.data.scrollTop
    };
    
    wx.setStorageSync(progressKey, progress);
  },

  loadReadingProgress(ebookId) {
    // 加载阅读进度
    const progressKey = `ebook_progress_${ebookId}`;
    const progress = wx.getStorageSync(progressKey);
    
    if (progress) {
      this.setData({
        currentPage: progress.page || 1,
        scrollTop: progress.scrollTop || 0
      });
    }
  },

  onShow() {
    // 加载字体大小偏好
    const fontSize = wx.getStorageSync('ebook_font_size');
    if (fontSize) {
      this.setData({ fontSize });
    }
    
    // 如果有选中的电子书，加载阅读进度
    if (this.data.selectedEbook) {
      this.loadReadingProgress(this.data.selectedEbook.id);
    }
  }
});