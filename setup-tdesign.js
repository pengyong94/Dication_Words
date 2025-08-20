console.log('🎨 TDesign 小程序组件库配置指南');
console.log('=====================================\n');

console.log('✅ TDesign 组件库已安装完成！\n');

console.log('📋 接下来需要在微信开发者工具中完成以下步骤：\n');

console.log('1. 构建 npm 包：');
console.log('   - 在微信开发者工具中点击菜单栏的"工具"');
console.log('   - 选择"构建 npm"');
console.log('   - 等待构建完成\n');

console.log('2. 验证构建结果：');
console.log('   - 构建完成后，项目根目录会出现 miniprogram_npm 文件夹');
console.log('   - 该文件夹包含 tdesign-miniprogram 组件\n');

console.log('3. 重新编译项目：');
console.log('   - 点击"编译"按钮');
console.log('   - 确认不再出现组件找不到的错误\n');

console.log('🔧 如果仍然出现问题，请检查：');
console.log('   - project.config.json 中的 setting.packNpmManually 是否为 false');
console.log('   - package.json 中是否包含 tdesign-miniprogram 依赖');
console.log('   - 微信开发者工具版本是否支持 npm 构建\n');

console.log('💡 TDesign 组件使用示例：');
console.log('   在 .json 文件中：');
console.log('   {');
console.log('     "usingComponents": {');
console.log('       "t-button": "tdesign-miniprogram/button/button"');
console.log('     }');
console.log('   }\n');
console.log('   在 .wxml 文件中：');
console.log('   <t-button type="primary">按钮文本</t-button>\n');

console.log('🎉 配置完成后，您的小程序就可以正常使用 TDesign 组件了！');