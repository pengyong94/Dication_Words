// cloudfunctions/saveDictationResult/index.js
const cloud = require('wx-server-sdk');

// 配置信息
const config = {
  ENV_ID: 'cloud1-1g2pyaz5108deba0'
};

cloud.init({
  env: config.ENV_ID
});

const db = cloud.database();

exports.main = async (event, context) => {
  const { taskId, results } = event;
  const wxContext = cloud.getWXContext();
  
  try {
    // 验证输入
    if (!taskId) {
      return {
        success: false,
        message: '任务ID不能为空'
      };
    }

    if (!results || !Array.isArray(results)) {
      return {
        success: false,
        message: '听写结果不能为空'
      };
    }

    // 验证任务是否存在且属于当前用户
    const taskResult = await db.collection('dictation_tasks').doc(taskId).get();
    
    if (!taskResult.data) {
      return {
        success: false,
        message: '任务不存在'
      };
    }

    if (taskResult.data._openid !== wxContext.OPENID) {
      return {
        success: false,
        message: '无权限访问此任务'
      };
    }

    // 计算统计信息
    const totalWords = results.length;
    const completedWords = results.filter(r => r.completed).length;
    const completionRate = totalWords > 0 ? Math.round((completedWords / totalWords) * 100) : 0;

    // 保存听写结果
    const resultData = {
      _openid: wxContext.OPENID,
      taskId,
      results,
      totalWords,
      completedWords,
      completionRate,
      createdAt: new Date()
    };

    const saveResult = await db.collection('dictation_results').add({
      data: resultData
    });

    // 更新任务状态
    await db.collection('dictation_tasks').doc(taskId).update({
      data: {
        status: 'completed',
        completedAt: new Date()
      }
    });

    // 更新用户统计信息
    await updateUserStats(wxContext.OPENID, totalWords);

    return {
      success: true,
      data: {
        resultId: saveResult._id,
        totalWords,
        completedWords,
        completionRate
      },
      message: '听写结果保存成功'
    };

  } catch (error) {
    console.error('保存听写结果失败:', error);
    return {
      success: false,
      message: '保存结果失败，请重试'
    };
  }
};

// 更新用户统计信息
async function updateUserStats(openid, wordsCount) {
  try {
    await db.collection('users').where({
      _openid: openid
    }).update({
      data: {
        totalDictations: db.command.inc(1),
        totalWords: db.command.inc(wordsCount),
        lastDictationAt: new Date()
      }
    });
  } catch (error) {
    console.error('更新用户统计失败:', error);
  }
}