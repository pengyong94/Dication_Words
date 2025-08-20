/**
 * 数据库集合创建脚本
 * 自动创建微信小程序英语听写应用所需的数据库集合
 */

const cloud = require('wx-server-sdk');

// 初始化云开发
cloud.init({
  env: 'cloud1-1g2pyaz5108deba0'
});

const db = cloud.database();

async function createCollections() {
  console.log('🚀 开始创建数据库集合...');
  
  const collections = [
    {
      name: 'users',
      description: '用户信息集合',
      fields: {
        _openid: '用户openid',
        nickName: '用户昵称',
        avatarUrl: '用户头像',
        createdAt: '创建时间',
        lastLoginAt: '最后登录时间',
        loginCount: '登录次数'
      }
    },
    {
      name: 'dictation_tasks',
      description: '听写任务集合',
      fields: {
        _openid: '用户openid',
        words: '单词列表',
        audioUrls: '音频URL列表',
        status: '任务状态',
        createdAt: '创建时间'
      }
    },
    {
      name: 'dictation_results',
      description: '听写结果集合',
      fields: {
        _openid: '用户openid',
        taskId: '任务ID',
        results: '听写结果',
        totalWords: '总单词数',
        completedAt: '完成时间'
      }
    }
  ];

  for (const collection of collections) {
    try {
      // 检查集合是否已存在
      const existingCollections = await db.listCollections();
      const exists = existingCollections.collections.some(c => c.name === collection.name);
      
      if (exists) {
        console.log(`✅ 集合 ${collection.name} 已存在`);
      } else {
        // 创建集合
        await db.createCollection(collection.name);
        console.log(`✅ 集合 ${collection.name} 创建成功`);
      }
      
      // 显示集合字段说明
      console.log(`   📋 ${collection.description}:`);
      Object.entries(collection.fields).forEach(([field, desc]) => {
        console.log(`      - ${field}: ${desc}`);
      });
      console.log('');
      
    } catch (error) {
      console.error(`❌ 创建集合 ${collection.name} 失败:`, error.message);
    }
  }
}

async function setupSecurityRules() {
  console.log('🔒 开始设置数据库安全规则...');
  
  const securityRules = [
    {
      collection: 'users',
      rule: {
        read: 'auth != null && doc._openid == auth.openid',
        write: 'auth != null && doc._openid == auth.openid'
      }
    },
    {
      collection: 'dictation_tasks',
      rule: {
        read: 'auth != null && doc._openid == auth.openid',
        write: 'auth != null && doc._openid == auth.openid'
      }
    },
    {
      collection: 'dictation_results',
      rule: {
        read: 'auth != null && doc._openid == auth.openid',
        write: 'auth != null && doc._openid == auth.openid'
      }
    }
  ];

  for (const { collection, rule } of securityRules) {
    try {
      // 注意：这里只是示例，实际的安全规则设置需要通过云开发控制台或特定API
      console.log(`✅ 集合 ${collection} 安全规则配置:`);
      console.log(`   - 读取权限: ${rule.read}`);
      console.log(`   - 写入权限: ${rule.write}`);
    } catch (error) {
      console.error(`❌ 设置 ${collection} 安全规则失败:`, error.message);
    }
  }
}

async function insertSampleData() {
  console.log('📝 插入示例数据...');
  
  try {
    // 插入示例用户数据（仅用于测试）
    const sampleUser = {
      _openid: 'sample_openid_123',
      nickName: '测试用户',
      avatarUrl: '',
      createdAt: new Date(),
      lastLoginAt: new Date(),
      loginCount: 1
    };
    
    // 检查是否已有示例数据
    const existingUser = await db.collection('users').where({
      _openid: 'sample_openid_123'
    }).get();
    
    if (existingUser.data.length === 0) {
      await db.collection('users').add({
        data: sampleUser
      });
      console.log('✅ 示例用户数据插入成功');
    } else {
      console.log('✅ 示例用户数据已存在');
    }
    
  } catch (error) {
    console.error('❌ 插入示例数据失败:', error.message);
  }
}

// 主函数
async function main() {
  try {
    await createCollections();
    await setupSecurityRules();
    await insertSampleData();
    
    console.log('🎉 数据库设置完成！');
    console.log('\n📋 接下来请：');
    console.log('1. 在云开发控制台确认集合已创建');
    console.log('2. 手动设置数据库安全规则（如需要）');
    console.log('3. 开始部署云函数');
    console.log('\n🔗 数据库管理链接：');
    console.log('https://tcb.cloud.tencent.com/dev?envId=cloud1-1g2pyaz5108deba0#/db/doc');
    
  } catch (error) {
    console.error('❌ 数据库设置失败:', error);
  }
}

// 如果直接运行此脚本
if (require.main === module) {
  main();
}

module.exports = {
  createCollections,
  setupSecurityRules,
  insertSampleData
};