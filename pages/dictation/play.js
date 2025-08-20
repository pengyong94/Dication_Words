// pages/dictation/play.js
import Toast from 'tdesign-miniprogram/toast/index';

Page({
  data: {
    taskId: '',
    wordList: [],
    currentIndex: 0,
    totalWords: 0,
    currentWord: null,
    progressPercentage: 0,
    
    // 播放状态
    playing: false,
    loading: true,
    error: '',
    canComplete: false,
    canReplay: false,
    showWord: false,
    
    // UI状态
    listExpanded: false,
    
    // 音频相关
    audioContext: null,
    audioUrl: ''
  },

  onLoad(options) {
    const { taskId } = options;
    if (!taskId) {
      this.showError('缺少任务ID');
      return;
    }
    
    this.setData({ taskId });
    this.initAudioContext();
    this.loadDictationTask();
  },

  onUnload() {
    this.destroyAudioContext();
  },

  // 初始化音频上下文
  initAudioContext() {
    const audioContext = wx.createInnerAudioContext();
    
    audioContext.onPlay(() => {
      console.log('音频开始播放');
      this.setData({ 
        playing: true,
        canComplete: true,
        canReplay: true
      });
    });

    audioContext.onPause(() => {
      console.log('音频暂停');
      this.setData({ playing: false });
    });

    audioContext.onStop(() => {
      console.log('音频停止');
      this.setData({ playing: false });
    });

    audioContext.onEnded(() => {
      console.log('音频播放结束');
      this.setData({ playing: false });
    });

    audioContext.onError((error) => {
      console.error('音频播放错误:', error);
      this.setData({ 
        playing: false,
        error: '音频播放失败，请重试'
      });
      Toast({
        context: this,
        selector: '#t-toast',
        message: '音频播放失败',
        theme: 'error'
      });
    });

    this.setData({ audioContext });
  },

  // 销毁音频上下文
  destroyAudioContext() {
    const { audioContext } = this.data;
    if (audioContext) {
      audioContext.destroy();
    }
  },

  // 加载听写任务
  async loadDictationTask() {
    try {
      this.setData({ loading: true, error: '' });
      
      const result = await wx.cloud.callFunction({
        name: 'getDictationDetail',
        data: { taskId: this.data.taskId }
      });

      // 检查云函数调用是否成功，并获取任务详情
      if (result.result.success && result.result.data && result.result.data.task) {
        const { words, audioUrls } = result.result.data.task;
        
        // 校验返回的数据是否有效
        if (!Array.isArray(words) || !Array.isArray(audioUrls) || words.length !== audioUrls.length) {
          throw new Error('任务数据格式不正确');
        }

        const wordList = words.map((word, index) => ({
          word,
          audioUrl: audioUrls[index]?.url, // 安全地从对象中获取url
          completed: false
        }));

        this.setData({
          wordList,
          totalWords: words.length,
          currentWord: wordList[0] || null, // 处理空数组情况
          loading: false
        });

        this.updateProgress();
        // 确保在设置currentWord之后再预加载
        if (wordList.length > 0) {
          this.preloadCurrentAudio();
        }
      } else {
        throw new Error(result.result.message || '加载任务失败');
      }
    } catch (error) {
      console.error('加载听写任务失败:', error);
      this.showError('加载任务失败，请重试');
    }
  },

  // 预加载当前音频
  async preloadCurrentAudio() {
    const { currentWord, audioContext } = this.data;
    if (!currentWord || !audioContext) return;

    try {
      // 设置音频源
      audioContext.src = currentWord.audioUrl;
      console.log('音频预加载完成:', currentWord.word);
    } catch (error) {
      console.error('音频预加载失败:', error);
      this.showError('音频加载失败');
    }
  },

  // 切换播放状态
  togglePlay() {
    const { audioContext, playing, currentWord } = this.data;
    
    if (!audioContext || !currentWord) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '音频未准备好',
        theme: 'warning'
      });
      return;
    }

    if (playing) {
      audioContext.pause();
    } else {
      audioContext.play();
    }
  },

  // 重播音频
  replayAudio() {
    const { audioContext, canReplay } = this.data;
    
    if (!canReplay || !audioContext) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请先播放音频',
        theme: 'warning'
      });
      return;
    }

    audioContext.stop();
    audioContext.play();
  },

  // 切换单词显示
  toggleWordDisplay() {
    this.setData({
      showWord: !this.data.showWord
    });
  },

  // 完成当前单词
  completeCurrentWord() {
    const { canComplete, currentIndex, wordList, totalWords } = this.data;
    
    if (!canComplete) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请先播放单词发音',
        theme: 'warning'
      });
      return;
    }

    // 标记当前单词为已完成
    const updatedWordList = [...wordList];
    updatedWordList[currentIndex].completed = true;

    // 移动到下一个单词
    const nextIndex = currentIndex + 1;
    if (nextIndex < totalWords) {
      const nextWord = updatedWordList[nextIndex];
      
      this.setData({
        wordList: updatedWordList,
        currentIndex: nextIndex,
        currentWord: nextWord,
        audioUrl: nextWord.audioUrl,
        canComplete: false,
        canReplay: false,
        showWord: false,
        playing: false
      });

      this.updateProgress();
      this.preloadCurrentAudio();
      
      Toast({
        context: this,
        selector: '#t-toast',
        message: `进入第 ${nextIndex + 1} 个单词`,
        theme: 'success'
      });
    } else {
      // 所有单词完成
      this.setData({ wordList: updatedWordList });
      this.finishDictation();
    }
  },

  // 结束听写
  async finishDictation() {
    const { canComplete } = this.data;
    
    if (!canComplete) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请先播放最后一个单词',
        theme: 'warning'
      });
      return;
    }

    try {
      wx.showLoading({ title: '保存中...' });

      // 保存听写结果
      const results = this.data.wordList.map(item => ({
        word: item.word,
        completed: item.completed,
        playedAt: Date.now()
      }));

      await wx.cloud.callFunction({
        name: 'saveDictationResult',
        data: {
          taskId: this.data.taskId,
          results
        }
      });

      wx.hideLoading();
      
      Toast({
        context: this,
        selector: '#t-toast',
        message: '听写完成！',
        theme: 'success'
      });

      // 延迟跳转到结果页面
      setTimeout(() => {
        wx.redirectTo({
          url: `/pages/dictation/result?taskId=${this.data.taskId}`
        });
      }, 1500);

    } catch (error) {
      wx.hideLoading();
      console.error('保存听写结果失败:', error);
      Toast({
        context: this,
        selector: '#t-toast',
        message: '保存失败，请重试',
        theme: 'error'
      });
    }
  },

  // 跳转到指定单词
  jumpToWord(e) {
    const { index } = e.currentTarget.dataset;
    const { wordList, currentIndex } = this.data;
    
    if (index === currentIndex) return;
    
    // 只能跳转到已完成的单词或下一个单词
    if (index > currentIndex + 1) {
      Toast({
        context: this,
        selector: '#t-toast',
        message: '请按顺序完成听写',
        theme: 'warning'
      });
      return;
    }

    const targetWord = wordList[index];
    this.setData({
      currentIndex: index,
      currentWord: targetWord,
      audioUrl: targetWord.audioUrl,
      canComplete: targetWord.completed,
      canReplay: targetWord.completed,
      showWord: false,
      playing: false
    });

    this.updateProgress();
    this.preloadCurrentAudio();
    
    Toast({
      context: this,
      selector: '#t-toast',
      message: `跳转到第 ${index + 1} 个单词`,
      theme: 'success'
    });
  },

  // 切换列表展开状态
  toggleListExpand() {
    this.setData({
      listExpanded: !this.data.listExpanded
    });
  },

  // 更新进度
  updateProgress() {
    const { currentIndex, totalWords } = this.data;
    const progressPercentage = totalWords > 0 ? Math.round((currentIndex / totalWords) * 100) : 0;
    this.setData({ progressPercentage });
  },

  // 重试加载
  retryLoad() {
    this.loadDictationTask();
  },

  // 显示错误
  showError(message) {
    this.setData({ 
      loading: false, 
      error: message 
    });
    Toast({
      context: this,
      selector: '#t-toast',
      message,
      theme: 'error'
    });
  },

  // 计算属性
  get isLastWord() {
    const { currentIndex, totalWords } = this.data;
    return currentIndex === totalWords - 1;
  },

  onShow() {
    // 页面显示时的逻辑
  },

  onHide() {
    // 页面隐藏时暂停音频
    const { audioContext, playing } = this.data;
    if (audioContext && playing) {
      audioContext.pause();
    }
  },

  // 分享功能
  onShareAppMessage() {
    return {
      title: '英语听写练习',
      path: '/pages/index/index'
    };
  }
});