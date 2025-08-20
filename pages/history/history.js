// pages/history/history.js
Page({
  data: {
    historyList: [],
    loading: true,
    hasMore: true,
    page: 1,
    pageSize: 10
  },

  onLoad() {
    this.loadHistory();
  },

  // 加载历史记录
  async loadHistory(refresh = false) {
    if (this.data.loading && !refresh) return;
    
    try {
      this.setData({ loading: true });
      
      const page = refresh ? 1 : this.data.page;
      
      const result = await wx.cloud.callFunction({
        name: 'getUserHistory',
        data: {
          page,
          pageSize: this.data.pageSize
        }
      });

      if (result.result.success) {
        const newList = result.result.data.tasks || [];
        const historyList = refresh ? newList : [...this.data.historyList, ...newList];
        
        this.setData({
          historyList,
          hasMore: newList.length === this.data.pageSize,
          page: refresh ? 2 : this.data.page + 1
        });
      } else {
        throw new Error(result.result.message || '加载失败');
      }
    } catch (error) {
      console.error('加载历史记录失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 查看详情
  viewDetail(e) {
    const { taskid } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/pages/dictation/result?taskId=${taskid}`
    });
  },

  // 重新练习
  restartTask(e) {
    const { taskid } = e.currentTarget.dataset;
    wx.showModal({
      title: '重新练习',
      content: '确定要重新开始这次听写练习吗？',
      success: (res) => {
        if (res.confirm) {
          wx.navigateTo({
            url: `/pages/dictation/play?taskId=${taskid}`
          });
        }
      }
    });
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadHistory(true).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    if (this.data.hasMore && !this.data.loading) {
      this.loadHistory();
    }
  },

  // 格式化时间
  formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 86400000) { // 24小时内
      return date.toLocaleTimeString('zh-CN', {
        hour: '2-digit',
        minute: '2-digit'
      });
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric'
      });
    }
  }
});