#!/usr/bin/env node

/**
 * 微信小程序英语听写应用一键部署脚本
 * 自动执行项目初始化、数据库创建、云函数部署等操作
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 微信小程序英语听写应用一键部署');
console.log('=====================================\n');

// 步骤1：检查环境
function checkEnvironment() {
  console.log('📋 步骤1：检查部署环境...');
  
  // 检查必要文件
  const requiredFiles = [
    'project.config.json',
    'app.json',
    'cloudfunctions'
  ];
  
  for (const file of requiredFiles) {
    if (!fs.existsSync(path.join(__dirname, file))) {
      console.error(`❌ 缺少必要文件: ${file}`);
      process.exit(1);
    }
  }
  
  console.log('✅ 环境检查通过\n');
}

// 步骤2：初始化云开发配置
function initCloudConfig() {
  console.log('📋 步骤2：初始化云开发配置...');
  
  try {
    execSync('node init-cloud.js', { stdio: 'inherit' });
    console.log('✅ 云开发配置初始化完成\n');
  } catch (error) {
    console.error('❌ 云开发配置初始化失败:', error.message);
    process.exit(1);
  }
}

// 步骤3：创建数据库集合
function setupDatabase() {
  console.log('📋 步骤3：创建数据库集合...');
  
  try {
    // 注意：这个脚本需要在云函数环境中运行，这里只是示例
    console.log('⚠️  数据库集合创建需要在云开发环境中执行');
    console.log('   请手动运行: node setup-database.js');
    console.log('   或在云开发控制台手动创建集合\n');
  } catch (error) {
    console.error('❌ 数据库设置失败:', error.message);
  }
}

// 步骤4：检查云函数依赖
function checkCloudFunctions() {
  console.log('📋 步骤4：检查云函数配置...');
  
  const functions = ['login', 'createDictationTask', 'saveDictationResult', 'getUserHistory', 'getDictationDetail'];
  
  for (const funcName of functions) {
    const funcDir = path.join(__dirname, 'cloudfunctions', funcName);
    const packagePath = path.join(funcDir, 'package.json');
    const indexPath = path.join(funcDir, 'index.js');
    
    if (!fs.existsSync(funcDir)) {
      console.error(`❌ 云函数目录不存在: ${funcName}`);
      continue;
    }
    
    if (!fs.existsSync(packagePath)) {
      console.error(`❌ 缺少 package.json: ${funcName}`);
      continue;
    }
    
    if (!fs.existsSync(indexPath)) {
      console.error(`❌ 缺少 index.js: ${funcName}`);
      continue;
    }
    
    console.log(`✅ 云函数 ${funcName} 配置正确`);
  }
  
  console.log('✅ 云函数检查完成\n');
}

// 步骤5：生成部署清单
function generateDeploymentChecklist() {
  console.log('📋 步骤5：生成部署清单...');
  
  const checklist = `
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
- [ ] 运行命令: \`node setup-database.js\` (在云函数环境中)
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
\`\`\`json
{
  "read": "auth != null && doc._openid == auth.openid",
  "write": "auth != null && doc._openid == auth.openid"
}
\`\`\`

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
`;

  fs.writeFileSync(path.join(__dirname, 'DEPLOYMENT_CHECKLIST.md'), checklist);
  console.log('✅ 部署清单已生成: DEPLOYMENT_CHECKLIST.md\n');
}

// 主函数
function main() {
  try {
    checkEnvironment();
    initCloudConfig();
    setupDatabase();
    checkCloudFunctions();
    generateDeploymentChecklist();
    
    console.log('🎉 自动部署脚本执行完成！');
    console.log('\n📋 接下来请按照 DEPLOYMENT_CHECKLIST.md 中的步骤完成手动部署。');
    console.log('\n💡 提示：');
    console.log('1. 重启微信开发者工具是关键步骤');
    console.log('2. 确保云开发环境已正确关联');
    console.log('3. 云函数部署时选择"云端安装依赖"');
    console.log('4. 在真机上测试完整功能流程');
    
  } catch (error) {
    console.error('❌ 部署脚本执行失败:', error.message);
    process.exit(1);
  }
}

// 执行主函数
if (require.main === module) {
  main();
}

module.exports = {
  checkEnvironment,
  initCloudConfig,
  setupDatabase,
  checkCloudFunctions,
  generateDeploymentChecklist
};