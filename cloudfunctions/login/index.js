// 云函数入口文件
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloud1-1g2pyaz5108deba0'
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    // 获取用户openid
    const { OPENID, APPID, UNIONID } = wxContext
    
    // 查询用户是否已存在
    const userQuery = await db.collection('users').where({
      _openid: OPENID
    }).get()
    
    let userData = null
    
    if (userQuery.data.length === 0) {
      // 新用户，创建用户记录
      const createResult = await db.collection('users').add({
        data: {
          _openid: OPENID,
          appid: APPID,
          unionid: UNIONID,
          nickName: '用户' + OPENID.slice(-6),
          avatarUrl: '',
          createdAt: new Date(),
          lastLoginAt: new Date(),
          totalDictations: 0,
          totalWords: 0
        }
      })
      
      userData = {
        _id: createResult._id,
        openid: OPENID,
        nickName: '用户' + OPENID.slice(-6),
        avatarUrl: '',
        totalDictations: 0,
        totalWords: 0
      }
    } else {
      // 老用户，更新最后登录时间
      const user = userQuery.data[0]
      await db.collection('users').doc(user._id).update({
        data: {
          lastLoginAt: new Date()
        }
      })
      
      userData = {
        _id: user._id,
        openid: OPENID,
        nickName: user.nickName,
        avatarUrl: user.avatarUrl,
        totalDictations: user.totalDictations || 0,
        totalWords: user.totalWords || 0
      }
    }
    
    return {
      success: true,
      data: userData,
      message: '登录成功'
    }
    
  } catch (error) {
    console.error('登录失败:', error)
    return {
      success: false,
      data: null,
      message: '登录失败，请重试'
    }
  }
}