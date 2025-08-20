// pages/profile/history.js
Page({
  data: {
    loading: true,
    loadingMore: false,
    searchKeyword: '',
    activeTab: 'all',
    historyList: [],
    hasMore: true,
    page: 1,
    pageSize: 10,
    totalTasks: 0,
    totalWords: 0,
    studyDays: 0
  },

  onLoad() {
    this.loadHistoryList();
    this.loadStats();
  },

  onShow() {
    // 每次显示页面时刷新第一页数据
    this.refreshData();
  },

  // 刷新数据
  refreshData() {
    this.setData({
      page: 1,
      hasMore: true,
      historyList: []
    });
    this.loadHistoryList();
    this.loadStats();
  },

  // 加载历史记录列表
  async loadHistoryList(loadMore = false) {
    try {
      if (!loadMore) {
        this.setData({ loading: true });
      } else {
        this.setData({ loadingMore: true });
      }

      const { page, pageSize, searchKeyword, activeTab } = this.data;
      
      const result = await wx.cloud.callFunction({
        name: 'getUserHistory',
        data: {
          type: 'list',
          page: loadMore ? page + 1 : page,
          pageSize,
          keyword: searchKeyword,
          status: activeTab === 'all' ? '' : activeTab
        }
      });

      if (result.result.code === 0) {
        const { list, hasMore, total } = result.result.data;
        
        // 处理数据格式
        const processedList = this.processHistoryList(list);
        
        this.setData({
          historyList: loadMore ? [...this.data.historyList, ...processedList] : processedList,
          hasMore,
          page: loadMore ? page + 1 : page,
          loading: false,
          loadingMore: false
        });
      } else {
        throw new Error(result.result.message || '加载失败');
      }
    } catch (error) {
      console.error('加载历史记录失败:', error);
      this.setData({ 
        loading: false, 
        loadingMore: false 
      });
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    }
  },

  // 处理历史记录数据
  processHistoryList(list) {
    if (!list || list.length === 0) return [];

    const processedList = [];
    let lastDate = '';

    list.forEach((item, index) => {
      const date = new Date(item.createdAt);
      const dateStr = this.formatDate(date);
      const timeStr = this.formatTime(date);
      
      // 添加日期分组标识
      if (dateStr !== lastDate) {
        item.showDate = true;
        item.dateLabel = dateStr;
        lastDate = dateStr;
      } else {
        item.showDate = false;
      }

      // 添加时间标签
      item.timeLabel = timeStr;
      
      // 处理单词预览
      item.wordPreview = this.getWordPreview(item.words);
      
      // 处理完成状态
      item.status = item.completedAt ? 'completed' : 'incomplete';
      
      // 计算用时
      if (item.completedAt && item.createdAt) {
        const duration = item.completedAt - item.createdAt;
        item.duration = this.formatDuration(duration);
      }
      
      // 计算准确率（如果有结果数据）
      if (item.results && item.results.length > 0) {
        const correctCount = item.results.filter(r => r.isCorrect).length;
        item.accuracy = Math.round((correctCount / item.results.length) * 100);
      }

      processedList.push(item);
    });

    return processedList;
  },

  // 格式化日期
  formatDate(date) {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 86400000);
    const itemDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (itemDate.getTime() === today.getTime()) {
      return '今天';
    } else if (itemDate.getTime() === yesterday.getTime()) {
      return '昨天';
    } else if (now.getTime() - itemDate.getTime() < 7 * 86400000) {
      const days = ['日', '一', '二', '三', '四', '五', '六'];
      return `星期${days[date.getDay()]}`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric'
      });
    }
  },

  // 格式化时间
  formatTime(date) {
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false
    });
  },

  // 获取单词预览
  getWordPreview(words) {
    if (!words || words.length === 0) return '';
    
    const { searchKeyword } = this.data;
    let preview = words.slice(0, 5).join(', ');
    
    if (words.length > 5) {
      preview += '...';
    }
    
    // 搜索关键词高亮
    if (searchKeyword) {
      const regex = new RegExp(`(${searchKeyword})`, 'gi');
      preview = preview.replace(regex, '<span class="highlight">$1</span>');
    }
    
    return preview;
  },

  // 格式化持续时间
  formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);

    if (hours > 0) {
      return `${hours}小时${minutes % 60}分钟`;
    } else if (minutes > 0) {
      return `${minutes}分钟${seconds % 60}秒`;
    } else {
      return `${seconds}秒`;
    }
  },

  // 加载统计数据
  async loadStats() {
    try {
      const result = await wx.cloud.callFunction({
        name: 'getUserHistory',
        data: { type: 'stats' }
      });

      if (result.result.code === 0) {
        const { stats } = result.result.data;
        this.setData({
          totalTasks: stats.totalTasks || 0,
          totalWords: stats.totalWords || 0,
          studyDays: stats.studyDays || 0
        });
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
    }
  },

  // 搜索输入变化
  onSearchChange(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  // 搜索提交
  onSearchSubmit() {
    this.refreshData();
  },

  // 清除搜索
  onSearchClear() {
    this.setData({ searchKeyword: '' });
    this.refreshData();
  },

  // 标签页切换
  onTabChange(e) {
    this.setData({ activeTab: e.detail.value });
    this.refreshData();
  },

  // 查看任务详情
  viewTaskDetail(e) {
    const { taskId } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/dictation/result?taskId=${taskId}`
    });
  },

  // 继续任务
  continueTask(e) {
    const { taskId, completed } = e.currentTarget.dataset;
    
    if (completed) {
      // 已完成的任务，重新练习
      wx.showModal({
        title: '重新练习',
        content: '确定要重新开始这次听写练习吗？',
        success: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: `/pages/dictation/play?taskId=${taskId}`
            });
          }
        }
      });
    } else {
      // 未完成的任务，继续练习
      wx.navigateTo({
        url: `/pages/dictation/play?taskId=${taskId}`
      });
    }
  },

  // 删除任务
  deleteTask(e) {
    const { taskId } = e.currentTarget.dataset;
    
    wx.showModal({
      title: '删除确认',
      content: '确定要删除这条听写记录吗？删除后无法恢复。',
      success: async (res) => {
        if (res.confirm) {
          try {
            wx.showLoading({ title: '删除中...' });
            
            const result = await wx.cloud.callFunction({
              name: 'getUserHistory',
              data: {
                type: 'delete',
                taskId
              }
            });

            wx.hideLoading();

            if (result.result.code === 0) {
              wx.showToast({
                title: '删除成功',
                icon: 'success'
              });
              
              // 刷新列表
              this.refreshData();
            } else {
              throw new Error(result.result.message || '删除失败');
            }
          } catch (error) {
            wx.hideLoading();
            console.error('删除任务失败:', error);
            wx.showToast({
              title: '删除失败',
              icon: 'none'
            });
          }
        }
      }
    });
  },

  // 加载更多
  loadMore() {
    if (!this.data.hasMore || this.data.loadingMore) return;
    this.loadHistoryList(true);
  },

  // 返回首页
  goToHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 阻止事件冒泡
  stopPropagation() {
    // 空函数，用于阻止事件冒泡
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.refreshData();
    setTimeout(() => {
      wx.stopPullDownRefresh();
    }, 1000);
  },

  // 触底加载更多
  onReachBottom() {
    this.loadMore();
  },

  // 分享功能
  onShareAppMessage() {
    const { totalTasks, totalWords } = this.data;
    
    return {
      title: `我在英语听写小程序已经练习了${totalTasks}次，累计${totalWords}个单词！`,
      path: '/pages/index/index'
    };
  },

  onShareTimeline() {
    const { totalTasks, totalWords } = this.data;
    
    return {
      title: `英语听写练习：${totalTasks}次练习，${totalWords}个单词`,
      query: ''
    };
  }
});