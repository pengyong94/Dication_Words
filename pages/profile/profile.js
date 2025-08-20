// pages/profile/profile.js
Page({
  data: {
    userInfo: {},
    hasUserInfo: 0,
    canIUseGetUserProfile: 0,
    
    // 统计数据
    stats: {
      totalPractices: 0,
      totalWords: 0,
      studyDays: 0,
      completionRate: 0
    },
    
    // 最近练习记录
    recentTasks: [],
    
    // 单词统计数据
    wordStats: [],
    
    loading: 1,
    statsLoading: 0
  },

  onLoad() {
    if (wx.getUserProfile) {
      this.setData({
        canIUseGetUserProfile: 1
      });
    }
    
    this.loadUserData();
  },

  onShow() {
    // 每次显示页面时刷新数据
    this.loadUserData();
  },

  // 加载用户数据
  async loadUserData() {
    try {
      this.setData({ loading: 1 });
      
      // 获取用户信息
      const userInfo = wx.getStorageSync('userInfo');
      if (userInfo) {
        this.setData({
          userInfo,
          hasUserInfo: 1
        });
      }
      
      // 获取统计数据
      await this.loadUserStats();
      
    } catch (error) {
      console.error('加载用户数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: 0 });
    }
  },

  // 加载用户统计数据
  async loadUserStats() {
    try {
      this.setData({ statsLoading: 1 });
      
      const result = await wx.cloud.callFunction({
        name: 'getUserStats',
        data: {
          limit: 5
        }
      });

      console.log('云函数返回结果:', result);

      // 检查云函数调用是否成功
      if (result.errMsg === 'cloud.callFunction:ok' && result.result) {
        const response = result.result;
        console.log('云函数响应:', response);
        
        // 检查云函数是否执行成功
        if (response.success && response.data) {
          const data = response.data;
          console.log('解析的数据:', data);
          
          // 处理统计数据 - 直接使用云函数返回的 stats 对象
          let stats = data.stats || {
            totalPractices: 0,
            totalWords: 0,
            studyDays: 0,
            completionRate: 0
          };
          
          // 处理最近任务数据 - 直接使用云函数返回的 recentTasks 数组
          let recentTasks = data.recentTasks || [];
          
          // 处理单词统计数据
          let wordStats = data.wordStats || [];
          
          console.log('最终处理的数据:', { stats, recentTasks, wordStats });
          console.log('recentTasks 长度:', recentTasks.length);
          
          this.setData({
            stats,
            recentTasks,
            wordStats
          });
          
          console.log('页面数据更新完成，当前 recentTasks:', this.data.recentTasks);
          
        } else {
          throw new Error(response.message || '云函数执行失败');
        }
      } else {
        throw new Error('云函数调用失败');
      }
    } catch (error) {
      console.error('获取统计数据失败:', error);
      // 设置默认值
      this.setData({
        stats: {
          totalPractices: 0,
          totalWords: 0,
          studyDays: 0,
          completionRate: 0
        },
        recentTasks: [],
        wordStats: []
      });
      
      wx.showToast({
        title: '统计数据加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ statsLoading: 0 });
    }
  },

  // 获取用户信息
  getUserProfile() {
    wx.getUserProfile({
      desc: '用于完善用户资料',
      success: (res) => {
        this.setData({
          userInfo: res.userInfo,
          hasUserInfo: 1
        });
        
        // 保存到本地存储
        wx.setStorageSync('userInfo', res.userInfo);
      },
      fail: (error) => {
        console.error('获取用户信息失败:', error);
        wx.showToast({
          title: '获取用户信息失败',
          icon: 'none'
        });
      }
    });
  },

  // 查看听写历史
  viewHistory() {
    if (this.data.recentTasks.length === 0) {
      wx.showToast({
        title: '暂无练习记录',
        icon: 'none'
      });
      return;
    }
    
    wx.navigateTo({
      url: '/pages/history/history'
    });
  },

  // 查看学习统计
  viewStats() {
    wx.navigateTo({
      url: '/pages/stats/stats'
    });
  },

  // 查看设置
  viewSettings() {
    wx.showToast({
      title: '设置功能开发中',
      icon: 'none'
    });
  },

  // 开始练习
  startPractice() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 查看具体的听写记录
  viewTaskDetail(e) {
    const { taskid } = e.currentTarget.dataset;
    if (!taskid) return;
    
    wx.navigateTo({
      url: `/pages/dictation/result?taskId=${taskid}`
    });
  },

  // 刷新数据
  async refreshData() {
    await this.loadUserData();
    wx.showToast({
      title: '刷新成功',
      icon: 'success'
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadUserData().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 分享功能
  onShareAppMessage() {
    const { totalPractices, totalWords } = this.data.stats;
    
    return {
      title: `我已经完成了${totalPractices}次英语听写练习，累计${totalWords}个单词！`,
      path: '/pages/index/index'
    };
  },

  onShareTimeline() {
    const { totalPractices, totalWords } = this.data.stats;
    
    return {
      title: `英语听写练习：${totalPractices}次练习，${totalWords}个单词`,
      query: ''
    };
  },

  // 格式化日期显示
  formatDate(dateStr) {
    if (!dateStr) return '';
    
    const date = new Date(dateStr);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (days === 0) {
      return '今天';
    } else if (days === 1) {
      return '昨天';
    } else if (days < 7) {
      return `${days}天前`;
    } else {
      return `${date.getMonth() + 1}月${date.getDate()}日`;
    }
  },

  // 显示关于我们
  showAbout() {
    wx.showModal({
      title: '关于我们',
      content: '英语听写练习小程序\n版本：1.0.0\n帮助您提高英语听力和拼写能力',
      showCancel: 0,
      confirmText: '知道了'
    });
  },

  // 显示意见反馈
  showFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '如有问题或建议，请联系我们',
      showCancel: 0,
      confirmText: '知道了'
    });
  }
});