# 微信小程序英语听写应用部署指南

## 📋 部署前准备

### 1. 环境要求
- 微信开发者工具
- 已注册的微信小程序账号
- 已开通云开发服务

### 2. 配置信息
请确保以下配置信息正确：
- 云开发环境ID: `cloud1-1g2pyaz5108deba0`
- 通义千问TTS API Key: `sk-0422226e03064186a4e1149684b8097e`
- 腾讯云COS配置已在 `cloudfunctions/config.js` 中设置

## 🚀 部署步骤

### 第一步：导入项目
1. 打开微信开发者工具
2. 选择"导入项目"
3. 选择项目目录：`/Users/young/codebuddy/dictation_word`
4. 填入小程序AppID
5. 点击"导入"

### 第二步：配置云开发
1. 在微信开发者工具中点击"云开发"
2. 开通云开发服务（如未开通）
3. 选择环境：`cloud1-1g2pyaz5108deba0`
4. **重要**：配置完成后，重启微信开发者工具，确保 cloudfunctions 文件夹显示云图标

### 🔧 解决云函数上传问题

如果您的 cloudfunctions 文件夹没有显示云环境图标，请按以下步骤操作：

#### 方法一：检查项目配置
1. 确认 `project.config.json` 包含以下配置：
   ```json
   {
     "cloudfunctionRoot": "cloudfunctions/",
     "cloudbaseRoot": "cloudfunctions/",
     "cloudbaseEnv": "cloud1-1g2pyaz5108deba0"
   }
   ```

#### 方法二：重新关联云环境
1. 在微信开发者工具中，点击工具栏的"云开发"按钮
2. 如果提示选择环境，选择 `cloud1-1g2pyaz5108deba0`
3. 关闭并重新打开微信开发者工具
4. 此时 cloudfunctions 文件夹应该显示云图标

#### 方法三：手动初始化云开发
1. 在微信开发者工具中打开终端
2. 执行命令：`cd cloudfunctions && npm init -y`
3. 重启微信开发者工具

#### 验证配置成功
- cloudfunctions 文件夹应该显示云朵图标 ☁️
- 右键点击云函数文件夹时，应该看到"上传并部署"选项
- 在云开发控制台中能看到对应的环境

### 第三步：部署云函数
依次右键点击以下云函数文件夹，选择"上传并部署：云端安装依赖"：
- `cloudfunctions/login`
- `cloudfunctions/createDictationTask`
- `cloudfunctions/saveDictationResult`
- `cloudfunctions/getUserHistory`
- `cloudfunctions/getDictationDetail`

### 第四步：创建数据库集合
运行数据库设置脚本来自动创建所需的集合：

```bash
# 在项目根目录执行
node setup-database.js
```

脚本将自动创建以下集合：
- ✅ `users` 集合 - 用户信息存储
- ✅ `dictation_tasks` 集合 - 听写任务数据
- ✅ `dictation_results` 集合 - 听写结果记录

**注意**：如果脚本执行失败，您也可以手动在云开发控制台创建这些集合。

### 第五步：配置数据库安全规则
脚本会显示推荐的安全规则配置，您需要在云开发控制台手动设置：

1. 打开 [数据库管理控制台](https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc)
2. 为每个集合设置安全规则：
   ```json
   {
     "read": "auth != null && doc._openid == auth.openid",
     "write": "auth != null && doc._openid == auth.openid"
   }
   ```

### 第五步：测试功能
1. 在微信开发者工具中点击"预览"
2. 使用微信扫码在真机上测试
3. 测试流程：登录 → 输入单词 → 生成语音 → 听写练习 → 查看历史

## 🔧 功能测试清单

### 用户登录
- [ ] 微信授权登录
- [ ] 用户信息保存
- [ ] 登录状态维持

### 单词输入
- [ ] 单词输入界面
- [ ] 输入验证（英文单词）
- [ ] 单词列表管理

### 语音生成
- [ ] TTS API调用
- [ ] 音频文件生成
- [ ] COS存储上传

### 听写功能
- [ ] 音频播放控制
- [ ] 播放进度管理
- [ ] 听写结果记录

### 历史记录
- [ ] 历史记录查看
- [ ] 分页加载
- [ ] 详情查看

## 🐛 常见问题

### 1. 云函数部署失败
- 检查网络连接
- 确认云开发环境已开通
- 重新上传并部署

### 2. TTS语音生成失败
- 检查API Key是否正确
- 确认网络可访问通义千问API
- 查看云函数日志

### 3. 音频播放失败
- 检查COS配置是否正确
- 确认音频文件已成功上传
- 检查音频URL访问权限

### 4. 数据库操作失败
- 检查安全规则配置
- 确认用户已登录
- 查看数据库权限设置

## 📱 控制台管理链接

- [静态托管管理](https://console.cloud.tencent.com/tcb/hosting)
- [云函数管理](https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/scf/list)
- [数据库管理](https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc)

## 📞 技术支持

如遇到问题，请检查：
1. 微信开发者工具控制台错误信息
2. 云函数执行日志
3. 数据库操作日志
4. 网络连接状态

部署完成后，您就可以开始使用这个英语听写小程序了！