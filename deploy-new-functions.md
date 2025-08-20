# 部署新增云函数指南

## 需要部署的云函数

1. **getUserStats** - 获取用户统计信息
   - 路径: `cloudfunctions/getUserStats/`
   - 功能: 计算用户的练习次数、单词数、学习天数等统计信息

2. **getUserHistory** - 获取用户历史记录
   - 路径: `cloudfunctions/getUserHistory/`
   - 功能: 分页获取用户的听写历史记录

## 部署步骤

### 使用微信开发者工具界面部署

1. 打开微信开发者工具
2. 在左侧文件树中找到 `cloudfunctions` 文件夹
3. 右键点击 `getUserStats` 文件夹
4. 选择"创建并部署：云端安装依赖"
5. 等待部署完成
6. 重复步骤3-5，部署 `getUserHistory` 云函数

## 验证部署

部署完成后，可以在微信开发者工具的控制台中测试：

```javascript
// 测试 getUserStats
wx.cloud.callFunction({
  name: 'getUserStats',
  success: res => {
    console.log('getUserStats 测试结果:', res);
  }
});

// 测试 getUserHistory
wx.cloud.callFunction({
  name: 'getUserHistory',
  data: { page: 1, pageSize: 5 },
  success: res => {
    console.log('getUserHistory 测试结果:', res);
  }
});
```

## 功能说明

### getUserStats 返回数据结构
```json
{
  "success": true,
  "data": {
    "stats": {
      "totalPractices": 10,
      "totalWords": 50,
      "studyDays": 5,
      "completionRate": 85
    },
    "wordStats": [
      {"word": "apple", "count": 3},
      {"word": "book", "count": 2}
    ],
    "recentTasks": [...]
  }
}
```

### getUserHistory 返回数据结构
```json
{
  "success": true,
  "data": {
    "tasks": [...],
    "hasMore": true
  }
}