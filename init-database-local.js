#!/usr/bin/env node

const fs = require('fs');
const path = require('path');

console.log('🗄️ 数据库集合初始化脚本');
console.log('=====================================\n');

console.log('📋 此脚本将帮助您创建数据库集合。\n');

console.log('🚀 部署步骤：');
console.log('1. 首先确保您已经在微信开发者工具中配置好云开发环境');
console.log('2. 部署 initDatabase 云函数：');
console.log('   - 右键点击 cloudfunctions/initDatabase 文件夹');
console.log('   - 选择"上传并部署：云端安装依赖"');
console.log('   - 等待部署完成\n');

console.log('3. 在微信开发者工具中调用云函数：');
console.log('   - 打开微信开发者工具的"云开发"控制台');
console.log('   - 进入"云函数"页面');
console.log('   - 找到 initDatabase 函数，点击"测试"');
console.log('   - 输入测试参数：{}');
console.log('   - 点击"运行测试"');
console.log('   - 查看返回结果确认集合创建成功\n');

console.log('4. 或者在小程序代码中调用：');
console.log('```javascript');
console.log('wx.cloud.callFunction({');
console.log('  name: "initDatabase",');
console.log('  data: {},');
console.log('  success: res => {');
console.log('    console.log("数据库初始化结果:", res.result);');
console.log('  }');
console.log('});');
console.log('```\n');

console.log('📊 将创建以下数据库集合：');
console.log('- ✅ users (用户信息)');
console.log('- ✅ dictation_tasks (听写任务)');
console.log('- ✅ dictation_results (听写结果)\n');

console.log('🔒 安全规则配置：');
console.log('云函数执行后会返回推荐的安全规则配置，');
console.log('您需要在云开发控制台手动设置这些规则。\n');

console.log('🔗 云开发控制台链接：');
console.log('https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc\n');

console.log('💡 提示：');
console.log('- 确保云开发环境已正确配置');
console.log('- 确保有足够的权限创建数据库集合');
console.log('- 如果遇到问题，请检查云函数执行日志\n');

// 检查initDatabase云函数是否存在
const initDbPath = path.join(__dirname, 'cloudfunctions', 'initDatabase');
if (fs.existsSync(initDbPath)) {
  console.log('✅ initDatabase 云函数文件已准备就绪');
} else {
  console.log('❌ 未找到 initDatabase 云函数文件');
}

console.log('\n🎉 准备完成！请按照上述步骤部署并运行 initDatabase 云函数。');