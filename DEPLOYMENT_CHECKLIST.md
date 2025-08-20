
# 微信小程序英语听写应用部署清单

## ✅ 自动完成的步骤
- [x] 项目配置文件更新 (project.config.json)
- [x] 云函数目录结构创建
- [x] 云函数依赖配置 (package.json)
- [x] 页面文件创建完成

## 📋 需要手动完成的步骤

### 1. 微信开发者工具配置
- [ ] 关闭并重新打开微信开发者工具
- [ ] 点击"云开发"按钮，选择环境: cloud1-1g2pyaz5108deba0
- [ ] 确认 cloudfunctions 文件夹显示云朵图标 ☁️

### 2. 数据库集合创建
- [ ] 运行命令: `node setup-database.js` (在云函数环境中)
- [ ] 或在云开发控制台手动创建以下集合:
  - users (用户信息)
  - dictation_tasks (听写任务)
  - dictation_results (听写结果)

### 3. 云函数部署
依次右键点击以下云函数，选择"上传并部署：云端安装依赖"：
- [ ] cloudfunctions/login
- [ ] cloudfunctions/createDictationTask
- [ ] cloudfunctions/saveDictationResult
- [ ] cloudfunctions/getUserHistory
- [ ] cloudfunctions/getDictationDetail

### 4. 数据库安全规则设置
在云开发控制台为每个集合设置安全规则：
```json
{
  "read": "auth != null && doc._openid == auth.openid",
  "write": "auth != null && doc._openid == auth.openid"
}
```

### 5. 功能测试
- [ ] 用户登录功能
- [ ] 单词输入功能
- [ ] 语音生成功能
- [ ] 听写播放功能
- [ ] 历史记录功能

## 🔗 管理链接
- 云开发控制台: https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0
- 数据库管理: https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc
- 云函数管理: https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/scf/list

## 📞 遇到问题？
请参考 deploy.md 文件中的详细说明和常见问题解决方案。
