// cloudfunctions/initDatabase/index.js
const cloud = require('wx-server-sdk')

cloud.init({
  env: 'cloud1-1g2pyaz5108deba0'
})

const db = cloud.database()

// 云函数入口函数
exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext()
  
  try {
    console.log('开始初始化数据库集合...')
    
    // 要创建的集合列表
    const collections = [
      {
        name: 'users',
        description: '用户信息集合',
        sampleData: {
          _openid: 'sample_openid',
          nickName: '示例用户',
          avatarUrl: '',
          createdAt: new Date(),
          lastLoginAt: new Date(),
          loginCount: 1
        }
      },
      {
        name: 'dictation_tasks', 
        description: '听写任务集合',
        sampleData: {
          _openid: 'sample_openid',
          words: ['apple', 'banana'],
          audioUrls: ['https://example.com/audio1.mp3', 'https://example.com/audio2.mp3'],
          createdAt: new Date(),
          status: 'completed'
        }
      },
      {
        name: 'dictation_results',
        description: '听写结果集合',
        sampleData: {
          _openid: 'sample_openid',
          taskId: 'sample_task_id',
          results: [
            { word: 'apple', playedAt: new Date() },
            { word: 'banana', playedAt: new Date() }
          ],
          totalWords: 2,
          completedAt: new Date()
        }
      }
    ]
    
    const results = []
    
    // 创建每个集合
    for (const collection of collections) {
      try {
        // 直接尝试插入数据来创建集合
        const addResult = await db.collection(collection.name).add({
          data: {
            ...collection.sampleData,
            _isInitData: true,
            description: collection.description
          }
        })
        
        console.log(`集合 ${collection.name} 创建成功，插入了示例数据`)
        results.push({
          collection: collection.name,
          status: 'created',
          message: '集合创建成功并插入示例数据',
          docId: addResult._id
        })
        
      } catch (error) {
        // 如果插入失败，可能是集合已存在，尝试查询验证
        if (error.errCode === -502005) {
          // 集合不存在错误，重试插入
          try {
            const retryResult = await db.collection(collection.name).add({
              data: {
                ...collection.sampleData,
                _isInitData: true,
                description: collection.description,
                retryInsert: true
              }
            })
            
            console.log(`集合 ${collection.name} 重试创建成功`)
            results.push({
              collection: collection.name,
              status: 'created',
              message: '集合重试创建成功',
              docId: retryResult._id
            })
          } catch (retryError) {
            console.error(`集合 ${collection.name} 重试失败:`, retryError)
            results.push({
              collection: collection.name,
              status: 'error',
              message: `创建失败: ${retryError.message}`
            })
          }
        } else {
          // 其他错误，可能是集合已存在
          console.log(`集合 ${collection.name} 可能已存在:`, error.message)
          results.push({
            collection: collection.name,
            status: 'exists',
            message: '集合可能已存在或创建时遇到其他问题'
          })
        }
      }
    }
    
    // 设置数据库安全规则的建议
    const securityRules = {
      users: {
        read: "auth != null && doc._openid == auth.openid",
        write: "auth != null && doc._openid == auth.openid"
      },
      dictation_tasks: {
        read: "auth != null && doc._openid == auth.openid", 
        write: "auth != null && doc._openid == auth.openid"
      },
      dictation_results: {
        read: "auth != null && doc._openid == auth.openid",
        write: "auth != null && doc._openid == auth.openid"
      }
    }
    
    return {
      success: true,
      data: {
        results,
        securityRules,
        message: '数据库初始化完成',
        nextSteps: [
          '1. 在云开发控制台设置数据库安全规则',
          '2. 部署其他云函数',
          '3. 在小程序中测试功能'
        ]
      }
    }
    
  } catch (error) {
    console.error('数据库初始化失败:', error)
    return {
      success: false,
      error: error.message,
      message: '数据库初始化失败'
    }
  }
}