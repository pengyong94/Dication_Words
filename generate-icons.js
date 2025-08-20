const fs = require('fs');
const path = require('path');

// 创建简单的 PNG 图标数据（24x24像素的简单图标）
function createSimplePNG(color) {
  // 这是一个最小的 PNG 文件头和数据
  const width = 24;
  const height = 24;
  
  // PNG 文件签名
  const signature = Buffer.from([0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A]);
  
  // IHDR chunk
  const ihdr = Buffer.alloc(25);
  ihdr.writeUInt32BE(13, 0); // chunk length
  ihdr.write('IHDR', 4);
  ihdr.writeUInt32BE(width, 8);
  ihdr.writeUInt32BE(height, 12);
  ihdr.writeUInt8(8, 16); // bit depth
  ihdr.writeUInt8(2, 17); // color type (RGB)
  ihdr.writeUInt8(0, 18); // compression
  ihdr.writeUInt8(0, 19); // filter
  ihdr.writeUInt8(0, 20); // interlace
  
  // 计算 CRC
  const crc = require('zlib').crc32(ihdr.slice(4, 21));
  ihdr.writeUInt32BE(crc, 21);
  
  // 创建简单的图像数据
  const imageData = Buffer.alloc(width * height * 3);
  const [r, g, b] = color;
  
  for (let i = 0; i < imageData.length; i += 3) {
    imageData[i] = r;     // Red
    imageData[i + 1] = g; // Green  
    imageData[i + 2] = b; // Blue
  }
  
  // 压缩图像数据
  const compressed = require('zlib').deflateSync(imageData);
  
  // IDAT chunk
  const idat = Buffer.alloc(compressed.length + 12);
  idat.writeUInt32BE(compressed.length, 0);
  idat.write('IDAT', 4);
  compressed.copy(idat, 8);
  const idatCrc = require('zlib').crc32(idat.slice(4, idat.length - 4));
  idat.writeUInt32BE(idatCrc, idat.length - 4);
  
  // IEND chunk
  const iend = Buffer.from([0x00, 0x00, 0x00, 0x00, 0x49, 0x45, 0x4E, 0x44, 0xAE, 0x42, 0x60, 0x82]);
  
  return Buffer.concat([signature, ihdr, idat, iend]);
}

// 创建图标文件
const icons = [
  { name: 'dictation.png', color: [153, 153, 153] }, // 灰色
  { name: 'dictation-active.png', color: [26, 173, 25] }, // 绿色
  { name: 'profile.png', color: [153, 153, 153] }, // 灰色
  { name: 'profile-active.png', color: [26, 173, 25] } // 绿色
];

console.log('🎨 开始生成 tabBar 图标...');

icons.forEach(icon => {
  try {
    const pngData = createSimplePNG(icon.color);
    const filePath = path.join('images', 'tab', icon.name);
    fs.writeFileSync(filePath, pngData);
    console.log(`✅ 已生成: ${filePath}`);
  } catch (error) {
    console.error(`❌ 生成 ${icon.name} 失败:`, error.message);
  }
});

console.log('🎉 图标生成完成！');
console.log('\n📋 生成的文件：');
console.log('- images/tab/dictation.png (灰色听写图标)');
console.log('- images/tab/dictation-active.png (绿色听写图标)');
console.log('- images/tab/profile.png (灰色个人中心图标)');
console.log('- images/tab/profile-active.png (绿色个人中心图标)');
console.log('\n💡 提示：这些是简单的纯色图标，您可以稍后替换为更精美的设计。');