// cloudfunctions/getDictationDetail/index.js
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
  const { taskId, resultId } = event;
  const wxContext = cloud.getWXContext();
  
  try {
    // 验证输入
    if (!taskId && !resultId) {
      return {
        success: false,
        message: '任务ID或结果ID不能为空'
      };
    }

    let taskData = null;
    let resultData = null;

    // 如果提供了resultId，先获取结果记录
    if (resultId) {
      const resultQuery = await db.collection('dictation_results').doc(resultId).get();
      
      if (!resultQuery.data) {
        return {
          success: false,
          message: '听写结果不存在'
        };
      }

      if (resultQuery.data._openid !== wxContext.OPENID) {
        return {
          success: false,
          message: '无权限访问此结果'
        };
      }

      resultData = resultQuery.data;
      taskId = resultData.taskId;
    }

    // 获取任务详情
    const taskQuery = await db.collection('dictation_tasks').doc(taskId).get();
    
    if (!taskQuery.data) {
      return {
        success: false,
        message: '任务不存在'
      };
    }

    if (taskQuery.data._openid !== wxContext.OPENID) {
      return {
        success: false,
        message: '无权限访问此任务'
      };
    }

    taskData = taskQuery.data;

    // 如果没有提供resultId，尝试获取对应的结果记录
    if (!resultData) {
      const resultQuery = await db.collection('dictation_results')
        .where({
          _openid: wxContext.OPENID,
          taskId: taskId
        })
        .orderBy('createdAt', 'desc')
        .limit(1)
        .get();

      if (resultQuery.data.length > 0) {
        resultData = resultQuery.data[0];
      }
    }

    // 构建返回数据
    const detailData = {
      task: {
        id: taskData._id,
        words: taskData.words,
        audioUrls: taskData.audioUrls,
        status: taskData.status,
        createdAt: taskData.createdAt,
        completedAt: taskData.completedAt
      },
      result: resultData ? {
        id: resultData._id,
        results: resultData.results,
        totalWords: resultData.totalWords,
        completedWords: resultData.completedWords,
        completionRate: resultData.completionRate,
        createdAt: resultData.createdAt
      } : null
    };

    return {
      success: true,
      data: detailData,
      message: '获取详情成功'
    };

  } catch (error) {
    console.error('获取听写详情失败:', error);
    return {
      success: false,
      message: '获取详情失败，请重试'
    };
  }
};