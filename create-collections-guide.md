# 数据库集合创建指南

## 🎯 问题说明

微信云开发中，数据库集合需要通过特定方式创建。由于API限制，我们采用最直接有效的方法。

## 🚀 解决方案：手动创建集合

### 方法一：通过云开发控制台创建（推荐）

1. **打开云开发控制台**
   - 访问：https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc
   - 登录您的腾讯云账号

2. **创建集合**
   - 点击"创建集合"按钮
   - 依次创建以下集合：
     - `users`
     - `dictation_tasks`
     - `dictation_results`

3. **设置安全规则**
   - 为每个集合设置以下安全规则：
   ```json
   {
     "read": "auth != null && doc._openid == auth.openid",
     "write": "auth != null && doc._openid == auth.openid"
   }
   ```

### 方法二：通过小程序代码创建

在您的小程序中添加以下代码来创建集合：

```javascript
// 在 app.js 的 onLaunch 中添加
onLaunch: function () {
  // 初始化云开发
  wx.cloud.init({
    env: 'cloud1-1g2pyaz5108deba0'
  })
  
  // 创建数据库集合
  this.initDatabase()
},

initDatabase: function() {
  const db = wx.cloud.database()
  
  // 创建 users 集合
  db.collection('users').add({
    data: {
      _temp: true,
      createdAt: new Date()
    }
  }).then(res => {
    console.log('users 集合创建成功')
    // 删除临时数据
    db.collection('users').doc(res._id).remove()
  }).catch(err => {
    console.log('users 集合可能已存在')
  })
  
  // 创建 dictation_tasks 集合
  db.collection('dictation_tasks').add({
    data: {
      _temp: true,
      createdAt: new Date()
    }
  }).then(res => {
    console.log('dictation_tasks 集合创建成功')
    db.collection('dictation_tasks').doc(res._id).remove()
  }).catch(err => {
    console.log('dictation_tasks 集合可能已存在')
  })
  
  // 创建 dictation_results 集合
  db.collection('dictation_results').add({
    data: {
      _temp: true,
      createdAt: new Date()
    }
  }).then(res => {
    console.log('dictation_results 集合创建成功')
    db.collection('dictation_results').doc(res._id).remove()
  }).catch(err => {
    console.log('dictation_results 集合可能已存在')
  })
}
```

### 方法三：使用修复后的云函数

重新测试 `initDatabase` 云函数：

1. 在云开发控制台找到 `initDatabase` 函数
2. 点击"测试"
3. 输入参数：`{}`
4. 点击"运行测试"

修复后的云函数会直接尝试插入数据来创建集合，避免了查询不存在集合的问题。

## 📊 集合结构说明

### users 集合
```json
{
  "_id": "自动生成",
  "_openid": "用户openid",
  "nickName": "用户昵称",
  "avatarUrl": "头像URL",
  "createdAt": "创建时间",
  "lastLoginAt": "最后登录时间",
  "loginCount": "登录次数"
}
```

### dictation_tasks 集合
```json
{
  "_id": "任务ID",
  "_openid": "用户openid",
  "words": ["单词1", "单词2"],
  "audioUrls": ["音频URL1", "音频URL2"],
  "createdAt": "创建时间",
  "status": "任务状态"
}
```

### dictation_results 集合
```json
{
  "_id": "结果ID",
  "_openid": "用户openid",
  "taskId": "任务ID",
  "results": [
    {"word": "单词", "playedAt": "播放时间"}
  ],
  "totalWords": "总单词数",
  "completedAt": "完成时间"
}
```

## ✅ 验证集合创建成功

1. 在云开发控制台的数据库页面查看是否出现了三个集合
2. 每个集合都应该显示在集合列表中
3. 可以点击集合名称查看集合详情

## 🔗 相关链接

- [云开发控制台](https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0)
- [数据库管理](https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc)

## 💡 建议

推荐使用**方法一**（控制台创建），这是最直接可靠的方式。创建完成后，您就可以正常使用所有的云函数功能了。