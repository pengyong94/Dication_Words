// pages/login/login.js
const app = getApp()

Page({
  data: {
    loading: false
  },

  onLoad(options) {
    // 检查是否已经登录
    if (app.globalData.isLogin) {
      this.redirectToIndex()
    }
  },

  onShow() {
    // 每次显示页面时检查登录状态
    if (app.globalData.isLogin) {
      this.redirectToIndex()
    }
  },

  // 处理登录
  async handleLogin() {
    if (this.data.loading) return

    this.setData({ loading: true })

    try {
      // 获取用户授权
      const userProfile = await this.getUserProfile()
      
      if (userProfile) {
        // 调用应用登录方法
        const userInfo = await app.login()
        
        // 更新用户昵称和头像
        if (userProfile.nickName && userProfile.avatarUrl) {
          // 更新本地存储的用户信息
          const updatedUserInfo = {
            ...userInfo,
            nickName: userProfile.nickName,
            avatarUrl: userProfile.avatarUrl
          }
          app.globalData.userInfo = updatedUserInfo
          wx.setStorageSync('userInfo', updatedUserInfo)
        }

        wx.showToast({
          title: '登录成功',
          icon: 'success',
          duration: 1500
        })

        // 延迟跳转，让用户看到成功提示
        setTimeout(() => {
          this.redirectToIndex()
        }, 1500)
      }
    } catch (error) {
      console.error('登录失败:', error)
      wx.showToast({
        title: error.message || '登录失败，请重试',
        icon: 'none',
        duration: 2000
      })
    } finally {
      this.setData({ loading: false })
    }
  },

  // 获取用户信息
  getUserProfile() {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          resolve(res.userInfo)
        },
        fail: (err) => {
          console.error('获取用户信息失败:', err)
          // 如果用户拒绝授权，仍然可以登录，只是没有头像和昵称
          resolve(null)
        }
      })
    })
  },


  // 跳转到首页
  redirectToIndex() {
    wx.reLaunch({
      url: '/pages/index/index'
    })
  },

  // 查看用户协议
  onAgreementTap() {
    wx.showModal({
      title: '用户协议',
      content: '这里是用户协议的内容...',
      showCancel: false,
      confirmText: '我知道了'
    })
  },

  // 查看隐私政策
  onPrivacyTap() {
    wx.showModal({
      title: '隐私政策',
      content: '这里是隐私政策的内容...',
      showCancel: false,
      confirmText: '我知道了'
    })
  }
})