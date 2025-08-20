// pages/dictation/result.js
Page({
  data: {
    taskId: '',
    loading: true,
    error: '',
    
    // 统计数据
    totalWords: 0,
    completedWords: 0,
    completionRate: 0,
    totalDuration: 0,
    formattedDuration: '',
    completionTime: '',
    allCompleted: false,
    
    // 单词详情
    wordDetails: [],
    
    // 学习建议
    suggestions: [],
    
    // 音频播放
    currentAudioUrl: '',
    audioContext: null
  },

  onLoad(options) {
    const { taskId } = options;
    if (!taskId) {
      this.setData({ 
        error: '缺少任务ID',
        loading: false 
      });
      return;
    }
    
    this.setData({ taskId });
    this.loadDictationResult();
  },

  onUnload() {
    // 清理音频资源
    if (this.data.audioContext) {
      this.data.audioContext.destroy();
    }
  },

  // 加载听写结果
  async loadDictationResult() {
    try {
      this.setData({ loading: true, error: '' });
      
      const result = await wx.cloud.callFunction({
        name: 'getDictationDetail',
        data: { taskId: this.data.taskId }
      });

      if (result.result.success) {
        const taskData = result.result.data.task;
        const resultData = result.result.data.result;
        
        // 处理单词详情
        const wordDetails = taskData.words.map((word, index) => {
          const wordResult = resultData?.results?.find(r => r.word === word);
          return {
            word,
            audioUrl: taskData.audioUrls[index]?.url || taskData.audioUrls[index],
            completed: !!wordResult,
            playedAt: wordResult?.playedAt || null
          };
        });

        // 计算统计数据
        const totalWords = taskData.words.length;
        const completedWords = resultData ? resultData.completedWords : wordDetails.filter(item => item.completed).length;
        const completionRate = resultData ? resultData.completionRate : Math.round((completedWords / totalWords) * 100);
        const allCompleted = completedWords === totalWords;
        
        // 计算用时（从结果数据获取，如果没有则估算）
        const totalDuration = this.calculateDuration(resultData?.results || wordDetails);
        const formattedDuration = this.formatDuration(totalDuration);
        
        // 格式化完成时间
        const completionTime = this.formatCompletionTime(resultData?.createdAt || taskData.createdAt);
        
        // 生成学习建议
        const suggestions = this.generateSuggestions(completionRate, totalDuration, totalWords);

        this.setData({
          totalWords,
          completedWords,
          completionRate,
          allCompleted,
          totalDuration,
          formattedDuration,
          completionTime,
          wordDetails,
          suggestions,
          loading: false
        });

      } else {
        throw new Error(result.result.message || '加载结果失败');
      }
    } catch (error) {
      console.error('加载听写结果失败:', error);
      this.setData({ 
        error: '加载结果失败，请重试',
        loading: false 
      });
    }
  },

  // 计算用时
  calculateDuration(results) {
    if (!results || results.length === 0) return 0;
    
    // 如果有实际的播放时间记录，计算实际用时
    const playTimes = results.filter(r => r.playedAt).map(r => r.playedAt);
    if (playTimes.length > 1) {
      const minTime = Math.min(...playTimes);
      const maxTime = Math.max(...playTimes);
      const actualDuration = Math.round((maxTime - minTime) / 1000); // 转换为秒
      return Math.max(actualDuration, results.length * 10); // 最少每个单词10秒
    }
    
    // 如果没有时间记录，估算用时：每个单词平均20秒
    return results.length * 20;
  },

  // 格式化完成时间
  formatCompletionTime(timestamp) {
    if (!timestamp) return '刚刚';
    
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;
    
    if (diff < 60000) { // 1分钟内
      return '刚刚';
    } else if (diff < 3600000) { // 1小时内
      return `${Math.floor(diff / 60000)}分钟前`;
    } else if (diff < 86400000) { // 24小时内
      return `${Math.floor(diff / 3600000)}小时前`;
    } else {
      return date.toLocaleDateString('zh-CN', {
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  },

  // 格式化时长
  formatDuration(seconds) {
    if (seconds < 60) {
      return `${seconds}秒`;
    } else if (seconds < 3600) {
      const minutes = Math.floor(seconds / 60);
      const remainingSeconds = seconds % 60;
      return remainingSeconds > 0 ? `${minutes}分${remainingSeconds}秒` : `${minutes}分钟`;
    } else {
      const hours = Math.floor(seconds / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      return minutes > 0 ? `${hours}小时${minutes}分钟` : `${hours}小时`;
    }
  },

  // 格式化时间
  formatTime(timestamp) {
    if (!timestamp) return '';
    
    const date = new Date(timestamp);
    return date.toLocaleTimeString('zh-CN', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit'
    });
  },

  // 生成学习建议
  generateSuggestions(completionRate, duration, wordCount) {
    const suggestions = [];
    
    if (completionRate === 100) {
      suggestions.push('恭喜！您完成了所有单词的听写练习');
      suggestions.push('建议定期复习这些单词，加深记忆');
    } else if (completionRate >= 80) {
      suggestions.push('完成度很高！继续保持这种学习状态');
      suggestions.push('可以尝试增加单词数量来提高挑战');
    } else if (completionRate >= 60) {
      suggestions.push('还有进步空间，建议重新练习未完成的单词');
      suggestions.push('可以先显示单词再听发音，降低难度');
    } else {
      suggestions.push('建议从较简单的单词开始练习');
      suggestions.push('可以重复播放单词发音，熟悉后再继续');
    }
    
    if (wordCount >= 20) {
      suggestions.push('单词量较大，建议分批次练习，避免疲劳');
    }
    
    return suggestions;
  },

  // 重播单词
  replayWord(e) {
    const { word, url } = e.currentTarget.dataset;
    
    if (!url) {
      wx.showToast({
        title: '音频不可用',
        icon: 'none'
      });
      return;
    }

    // 创建音频上下文
    if (!this.data.audioContext) {
      const audioContext = wx.createInnerAudioContext();
      
      audioContext.onEnded(() => {
        console.log('重播结束');
      });
      
      audioContext.onError((error) => {
        console.error('重播失败:', error);
        wx.showToast({
          title: '播放失败',
          icon: 'none'
        });
      });
      
      this.setData({ audioContext });
    }

    // 播放音频
    this.data.audioContext.src = url;
    this.data.audioContext.play();
    
    wx.showToast({
      title: `播放: ${word}`,
      icon: 'none',
      duration: 1000
    });
  },

  // 音频播放结束
  onAudioEnded() {
    console.log('音频播放结束');
  },

  // 音频播放错误
  onAudioError(e) {
    console.error('音频播放错误:', e);
    wx.showToast({
      title: '播放失败',
      icon: 'none'
    });
  },

  // 重新练习
  restartDictation() {
    wx.showModal({
      title: '重新练习',
      content: '确定要重新开始这次听写练习吗？',
      success: (res) => {
        if (res.confirm) {
          wx.redirectTo({
            url: `/pages/dictation/play?taskId=${this.data.taskId}`
          });
        }
      }
    });
  },

  // 返回首页
  goHome() {
    wx.switchTab({
      url: '/pages/index/index'
    });
  },

  // 查看历史记录
  goToHistory() {
    wx.navigateTo({
      url: '/pages/profile/history'
    });
  },

  // 重试加载
  retryLoad() {
    this.loadDictationResult();
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadDictationResult().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  // 分享功能
  onShareAppMessage() {
    const { totalWords, completedWords, completionRate } = this.data;
    
    return {
      title: `我完成了${totalWords}个英语单词的听写，完成度${completionRate}%！`,
      path: '/pages/index/index',
      imageUrl: '' // 可以设置分享图片
    };
  },

  onShareTimeline() {
    const { totalWords, completionRate } = this.data;
    
    return {
      title: `英语听写练习：${totalWords}个单词，完成度${completionRate}%`,
      query: '',
      imageUrl: ''
    };
  }
});