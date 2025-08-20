// app.js
App({
  onLaunch() {
    // 初始化云开发
    if (!wx.cloud) {
      console.error('请使用 2.2.3 或以上的基础库以使用云能力');
    } else {
      wx.cloud.init({
        env: 'cloud1-1g2pyaz5108deba0', // 云开发环境ID
        traceUser: true,
      });
    }

    // 检查登录状态
    this.checkLoginStatus();
  },

  // 检查用户登录状态
  checkLoginStatus() {
    const userInfo = wx.getStorageSync('userInfo');
    if (userInfo && userInfo.openid) {
      this.globalData.userInfo = userInfo;
      this.globalData.isLogin = true;
    } else {
      this.globalData.isLogin = false;
    }
  },

  // 全局数据
  globalData: {
    userInfo: null,
    isLogin: false,
    currentTask: null // 当前听写任务
  },

  // 用户登录
  login() {
    return new Promise((resolve, reject) => {
      wx.cloud.callFunction({
        name: 'login',
        success: res => {
          if (res.result.success) {
            this.globalData.userInfo = res.result.data;
            this.globalData.isLogin = true;
            wx.setStorageSync('userInfo', res.result.data);
            resolve(res.result.data);
          } else {
            reject(res.result.message);
          }
        },
        fail: err => {
          console.error('登录失败', err);
          reject('登录失败');
        }
      });
    });
  },

  // 用户登出
  logout() {
    this.globalData.userInfo = null;
    this.globalData.isLogin = false;
    wx.removeStorageSync('userInfo');
    wx.reLaunch({
      url: '/pages/login/login'
    });
  }
});