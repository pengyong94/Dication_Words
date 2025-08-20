// pages/stats/stats.js
Page({
  data: {
    // 基础统计数据
    stats: {
      totalPractices: 0,
      totalWords: 0,
      studyDays: 0,
      completionRate: 0
    },
    
    // 单词统计数据（按学习次数降序）
    wordStats: [],
    
    // 当前显示的tab
    currentTab: 0,
    
    // 加载状态
    loading: true,
    
    // 分页相关
    pageSize: 20,
    currentPage: 1,
    hasMore: true
  },

  onLoad() {
    this.loadStatsData();
  },

  // 加载统计数据
  async loadStatsData() {
    try {
      this.setData({ loading: true });
      
      const result = await wx.cloud.callFunction({
        name: 'getUserStats',
        data: {
          limit: 100, // 获取更多数据用于统计
          includeWordStats: true
        }
      });

      console.log('统计页面获取数据:', result);

      if (result.errMsg === 'cloud.callFunction:ok' && result.result) {
        const response = result.result;
        
        if (response.success && response.data) {
          const data = response.data;
          
          // 基础统计数据
          const stats = data.stats || {
            totalPractices: 0,
            totalWords: 0,
            studyDays: 0,
            completionRate: 0
          };
          
          // 单词统计数据处理
          let wordStats = data.wordStats || [];
          
          // 如果没有单词统计，从任务数据中生成
          if (wordStats.length === 0 && data.recentTasks) {
            wordStats = this.generateWordStats(data.recentTasks);
          }
          
          // 按学习次数降序排列
          wordStats.sort((a, b) => b.count - a.count);
          
          // 计算需要在模板中显示的格式化数据
          const avgPracticesPerDay = stats.studyDays > 0 ? 
            (stats.totalPractices / stats.studyDays).toFixed(1) : '0';
          const avgWordsPerPractice = stats.totalPractices > 0 ? 
            (stats.totalWords / stats.totalPractices).toFixed(1) : '0';
          
          // 格式化完成率为百分比
          const formattedStats = {
            ...stats,
            completionRate: (stats.completionRate * 100).toFixed(1)
          };

          this.setData({
            stats: formattedStats,
            avgPracticesPerDay,
            avgWordsPerPractice,
            wordStats: wordStats.slice(0, this.data.pageSize),
            hasMore: wordStats.length > this.data.pageSize
          });
          
          // 保存完整数据用于分页
          this.allWordStats = wordStats;
          
        } else {
          throw new Error(response.message || '获取统计数据失败');
        }
      } else {
        throw new Error('云函数调用失败');
      }
    } catch (error) {
      console.error('加载统计数据失败:', error);
      wx.showToast({
        title: '加载失败',
        icon: 'none'
      });
    } finally {
      this.setData({ loading: false });
    }
  },

  // 从任务数据生成单词统计
  generateWordStats(tasks) {
    const wordCount = {};
    
    tasks.forEach(task => {
      if (task.words && Array.isArray(task.words)) {
        task.words.forEach(word => {
          if (typeof word === 'string') {
            wordCount[word] = (wordCount[word] || 0) + 1;
          } else if (word && word.word) {
            wordCount[word.word] = (wordCount[word.word] || 0) + 1;
          }
        });
      }
    });
    
    return Object.entries(wordCount).map(([word, count]) => ({
      word,
      count
    }));
  },


  // 加载更多单词统计
  loadMoreWords() {
    if (!this.data.hasMore || this.data.loading) return;
    
    const { currentPage, pageSize } = this.data;
    const startIndex = currentPage * pageSize;
    const endIndex = startIndex + pageSize;
    
    const moreWords = this.allWordStats.slice(startIndex, endIndex);
    
    this.setData({
      wordStats: [...this.data.wordStats, ...moreWords],
      currentPage: currentPage + 1,
      hasMore: endIndex < this.allWordStats.length
    });
  },

  // 查看单词详情
  viewWordDetail(e) {
    const { word } = e.currentTarget.dataset;
    wx.showModal({
      title: `单词: ${word}`,
      content: '单词详情功能开发中...',
      showCancel: false
    });
  },

  // 分享统计
  onShareAppMessage() {
    const { totalPractices, totalWords, studyDays } = this.data.stats;
    return {
      title: `我的学习统计：${totalPractices}次练习，${totalWords}个单词，坚持${studyDays}天！`,
      path: '/pages/index/index'
    };
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.setData({
      currentPage: 1,
      wordStats: [],
      hasMore: true
    });
    
    this.loadStatsData().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 上拉加载更多
  onReachBottom() {
    this.loadMoreWords();
  }
});