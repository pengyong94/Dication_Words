// pages/index/index.js
const app = getApp()

Page({
  data: {
    userInfo: {},
    inputText: '',
    wordList: [],
    wordCount: 0,
    generating: false,
    recentTasks: [],
    inputFocused: false
  },

  onLoad(options) {
    this.checkLoginStatus()
  },

  onShow() {
    this.checkLoginStatus()
    this.loadUserInfo()
    this.loadRecentTasks()
  },

  // 检查登录状态
  checkLoginStatus() {
    if (!app.globalData.isLogin) {
      wx.reLaunch({
        url: '/pages/login/login'
      })
      return
    }
  },

  // 加载用户信息
  loadUserInfo() {
    const userInfo = app.globalData.userInfo || {}
    this.setData({
      userInfo: userInfo
    })
  },

  // 加载最近任务
  async loadRecentTasks() {
    try {
      const res = await wx.cloud.callFunction({
        name: 'getUserHistory',
        data: {
          page: 1,
          pageSize: 3
        }
      })

      if (res.result && res.result.success && res.result.data && Array.isArray(res.result.data.records)) {
        const tasks = res.result.data.records.map(record => ({
          // 将 record 映射为前端需要的 task 格式
          taskId: record.taskId,
          resultId: record._id,
          words: record.taskInfo ? record.taskInfo.words : [],
          status: record.taskInfo ? record.taskInfo.status : 'completed', // 有结果记录说明已完成
          totalWords: record.totalWords || 0,
          completedWords: record.completedWords || 0,
          completionRate: record.completionRate || 0,
          createdAt: record.createdAt,
          createdAtText: this.formatTime(record.createdAt)
        }));
        
        this.setData({
          recentTasks: tasks
        });
        console.log('加载最近任务成功:', tasks);
      } else {
        // 如果数据格式不正确或获取失败，设置为空数组，避免页面错误
        this.setData({
          recentTasks: []
        });
        console.warn('加载最近任务失败或返回数据格式不正确:', res);
      }
    } catch (error) {
      this.setData({
        recentTasks: []
      });
      console.error('加载最近任务异常:', error);
    }
  },

  // 输入框内容变化
  onInputChange(e) {
    const inputText = e.detail.value
    const wordList = this.parseWords(inputText)
    
    this.setData({
      inputText: inputText,
      wordList: wordList,
      wordCount: wordList.length
    })
  },

  // 输入框获得焦点
  onInputFocus() {
    this.setData({
      inputFocused: true
    })
  },

  // 输入框失去焦点
  onInputBlur() {
    this.setData({
      inputFocused: false
    })
  },

  // 解析单词列表
  parseWords(text) {
    if (!text || !text.trim()) return []
    
    // 按行分割，过滤空行，去除空格，转小写，去重
    const words = text
      .split(/[\n\r,，]/)
      .map(word => word.trim().toLowerCase())
      .filter(word => word && /^[a-zA-Z\s]+$/.test(word))
      .filter((word, index, arr) => arr.indexOf(word) === index)
    
    return words.slice(0, 50) // 限制最多50个单词
  },

  // 清空输入
  clearInput() {
    wx.showModal({
      title: '确认清空',
      content: '确定要清空所有输入的单词吗？',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            inputText: '',
            wordList: [],
            wordCount: 0
          })
        }
      }
    })
  },

  // 显示示例
  showExamples() {
    const examples = [
      'apple\nbanana\norange\ngrape\nstrawberry',
      'cat\ndog\nbird\nfish\nrabbit',
      'book\npen\ndesk\nchair\ncomputer',
      'happy\nsad\nangry\nexcited\ntired'
    ]
    
    const randomExample = examples[Math.floor(Math.random() * examples.length)]
    
    wx.showModal({
      title: '单词示例',
      content: `以下是一些示例单词：\n\n${randomExample}`,
      confirmText: '使用示例',
      cancelText: '取消',
      success: (res) => {
        if (res.confirm) {
          this.setData({
            inputText: randomExample
          })
          this.onInputChange({ detail: { value: randomExample } })
        }
      }
    })
  },

  // 生成语音并开始听写
  async generateAudio() {
    if (this.data.wordList.length === 0) {
      this.showToast('请先输入要听写的单词', 'none')
      return
    }

    if (this.data.generating) return

    this.setData({ generating: true })

    try {
      wx.showLoading({
        title: '生成语音中...',
        mask: true
      })

      const res = await wx.cloud.callFunction({
        name: 'createDictationTask',
        data: {
          words: this.data.wordList
        }
      })

      wx.hideLoading()

      if (res.result.success) {
        const { taskId, successCount, totalWords } = res.result.data
        
        if (successCount === 0) {
          this.showToast('语音生成失败，请检查网络后重试', 'none')
          return
        }

        if (successCount < totalWords) {
          wx.showModal({
            title: '部分语音生成失败',
            content: `共${totalWords}个单词，成功生成${successCount}个语音。是否继续听写？`,
            success: (modalRes) => {
              if (modalRes.confirm) {
                this.startDictation(taskId)
              }
            }
          })
        } else {
          this.showToast('语音生成成功', 'success')
          setTimeout(() => {
            this.startDictation(taskId)
          }, 1500)
        }
      } else {
        this.showToast(res.result.message || '生成语音失败', 'none')
      }
    } catch (error) {
      wx.hideLoading()
      console.error('生成语音失败:', error)
      this.showToast('生成语音失败，请重试', 'none')
    } finally {
      this.setData({ generating: false })
    }
  },

  // 开始听写
  startDictation(taskId) {
    wx.navigateTo({
      url: `/pages/dictation/play?taskId=${taskId}`
    })
  },

  // 继续任务
  continueTask(e) {
    const task = e.currentTarget.dataset.task
    
    if (task.status === 'completed') {
      // 已完成的任务，查看结果
      wx.navigateTo({
        url: `/pages/dictation/result?taskId=${task.taskId}`
      })
    } else {
      // 未完成的任务，继续听写
      wx.navigateTo({
        url: `/pages/dictation/play?taskId=${task.taskId}`
      })
    }
  },

  // 跳转到历史记录
  goToHistory() {
    wx.navigateTo({
      url: '/pages/history/history'
    })
  },


  // 显示提示
  showToast(title, icon = 'none') {
    wx.showToast({
      title: title,
      icon: icon,
      duration: 2000
    })
  },

  // 格式化时间
  formatTime(date) {
    const now = new Date()
    const target = new Date(date)
    const diff = now - target
    
    const minute = 60 * 1000
    const hour = 60 * minute
    const day = 24 * hour
    
    if (diff < minute) {
      return '刚刚'
    } else if (diff < hour) {
      return `${Math.floor(diff / minute)}分钟前`
    } else if (diff < day) {
      return `${Math.floor(diff / hour)}小时前`
    } else if (diff < 7 * day) {
      return `${Math.floor(diff / day)}天前`
    } else {
      return target.toLocaleDateString()
    }
  },

  // 下拉刷新
  onPullDownRefresh() {
    this.loadUserInfo()
    this.loadRecentTasks()
    setTimeout(() => {
      wx.stopPullDownRefresh()
    }, 1000)
  }
})