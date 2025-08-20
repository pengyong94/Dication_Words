# 修复部署问题指南

## 🚨 当前问题

1. **云函数缺少依赖** - `wx-server-sdk` 模块未找到
2. **TDesign字体加载失败** - 网络资源加载问题
3. **默认头像路径错误** - 本地图片路径不存在

## 🔧 修复步骤

### 1. 修复云函数依赖问题

已创建 `package.json` 文件：
- `cloudfunctions/getUserStats/package.json`
- `cloudfunctions/getUserHistory/package.json`

**部署步骤：**
1. 在微信开发者工具中右键点击 `getUserStats` 文件夹
2. 选择"创建并部署：云端安装依赖"（重要：必须选择云端安装依赖）
3. 等待部署完成
4. 重复步骤1-3，部署 `getUserHistory` 云函数

### 2. 修复TDesign组件问题

**推荐方案：使用原生组件版本**

执行以下步骤替换为原生组件版本：

```bash
# 备份原文件
cp pages/profile/profile.wxml pages/profile/profile-tdesign.wxml.bak
cp pages/profile/profile.wxss pages/profile/profile-tdesign.wxss.bak

# 使用原生组件版本
cp pages/profile/profile-native.wxml pages/profile/profile.wxml
cp pages/profile/profile-native.wxss pages/profile/profile.wxss
```

或者在微信开发者工具中手动操作：
1. 将 `profile-native.wxml` 的内容复制到 `profile.wxml`
2. 将 `profile-native.wxss` 的内容复制到 `profile.wxss`

### 3. 头像问题已修复

已将默认头像路径改为微信官方CDN地址，避免本地图片路径问题。

## 🧪 测试验证

修复后请测试：

```javascript
// 在微信开发者工具控制台测试
wx.cloud.callFunction({
  name: 'getUserStats',
  success: res => {
    console.log('getUserStats 成功:', res);
  },
  fail: err => {
    console.error('getUserStats 失败:', err);
  }
});

wx.cloud.callFunction({
  name: 'getUserHistory',
  data: { page: 1, pageSize: 5 },
  success: res => {
    console.log('getUserHistory 成功:', res);
  },
  fail: err => {
    console.error('getUserHistory 失败:', err);
  }
});
```

## 📋 检查清单

- [ ] 云函数部署成功（选择"云端安装依赖"）
- [ ] 个人中心页面正常显示
- [ ] 统计数据能正确加载
- [ ] 听写历史功能正常
- [ ] 学习统计功能正常
- [ ] 所有按钮都能正常跳转

## 🔄 如果仍有问题

1. 检查云开发环境是否正确配置
2. 确认云函数权限设置
3. 查看微信开发者工具的错误日志
4. 重新部署所有云函数

## 📱 功能验证

修复完成后，个人中心应该具备以下功能：

✅ **统计信息显示**
- 总练习次数
- 累计单词数  
- 学习天数

✅ **功能菜单**
- 听写历史（可点击跳转）
- 学习统计（可点击跳转）
- 设置（显示开发中提示）

✅ **开始练习按钮**
- 能正确跳转到首页听写界面

✅ **历史记录**
- 显示最近的练习记录
- 支持查看详情和重新练习