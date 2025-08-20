/**
 * 云开发初始化脚本
 * 用于解决 cloudfunctions 文件夹不显示云环境的问题
 */

const fs = require('fs');
const path = require('path');

console.log('🚀 开始初始化云开发配置...');

// 1. 检查 project.config.json 配置
const projectConfigPath = path.join(__dirname, 'project.config.json');
if (fs.existsSync(projectConfigPath)) {
  const config = JSON.parse(fs.readFileSync(projectConfigPath, 'utf8'));
  
  // 添加云开发配置
  config.cloudfunctionRoot = 'cloudfunctions/';
  config.cloudbaseRoot = 'cloudfunctions/';
  config.cloudbaseEnv = 'cloud1-1g2pyaz5108deba0';
  
  fs.writeFileSync(projectConfigPath, JSON.stringify(config, null, 2));
  console.log('✅ project.config.json 配置已更新');
} else {
  console.log('❌ 未找到 project.config.json 文件');
}

// 2. 创建 cloudfunctions/package.json
const cloudPackagePath = path.join(__dirname, 'cloudfunctions', 'package.json');
const cloudPackageContent = {
  "name": "cloudfunctions",
  "version": "1.0.0",
  "description": "云函数根目录",
  "main": "index.js",
  "scripts": {
    "test": "echo \"Error: no test specified\" && exit 1"
  },
  "keywords": ["miniprogram", "cloud", "functions"],
  "author": "",
  "license": "ISC"
};

if (!fs.existsSync(path.dirname(cloudPackagePath))) {
  fs.mkdirSync(path.dirname(cloudPackagePath), { recursive: true });
}

fs.writeFileSync(cloudPackagePath, JSON.stringify(cloudPackageContent, null, 2));
console.log('✅ cloudfunctions/package.json 已创建');

// 3. 检查各个云函数的 package.json
const functions = ['login', 'createDictationTask', 'saveDictationResult', 'getUserHistory', 'getDictationDetail'];

functions.forEach(funcName => {
  const funcDir = path.join(__dirname, 'cloudfunctions', funcName);
  const packagePath = path.join(funcDir, 'package.json');
  
  if (fs.existsSync(funcDir) && !fs.existsSync(packagePath)) {
    const packageContent = {
      "name": funcName,
      "version": "1.0.0",
      "description": `${funcName} 云函数`,
      "main": "index.js",
      "dependencies": {
        "wx-server-sdk": "~2.6.3"
      }
    };
    
    // 为 createDictationTask 添加额外依赖
    if (funcName === 'createDictationTask') {
      packageContent.dependencies.axios = "^1.6.0";
      packageContent.dependencies["cos-nodejs-sdk-v5"] = "^2.12.0";
    }
    
    fs.writeFileSync(packagePath, JSON.stringify(packageContent, null, 2));
    console.log(`✅ ${funcName}/package.json 已创建`);
  }
});

console.log('\n🎉 云开发配置初始化完成！');
console.log('\n📋 接下来请按以下步骤操作：');
console.log('1. 关闭微信开发者工具');
console.log('2. 重新打开微信开发者工具');
console.log('3. 点击工具栏的"云开发"按钮');
console.log('4. 选择环境：cloud1-1g2pyaz5108deba0');
console.log('5. 确认 cloudfunctions 文件夹显示云朵图标 ☁️');
console.log('\n如果仍有问题，请参考 deploy.md 中的详细说明。');