// cloudfunctions/getUserStats/index.js
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { limit = 5, includeWordStats = false } = event;

  try {
    // 获取用户的所有听写任务（用于统计）
    const tasksResult = await db.collection('dictation_tasks')
      .where({
        _openid: openid
      })
      .orderBy('createdAt', 'desc')
      .get();

    // 获取用户的所有听写结果（用于统计）
    const resultsResult = await db.collection('dictation_results')
      .where({
        _openid: openid
      })
      .orderBy('createdAt', 'desc')
      .get();

    const allTasks = tasksResult.data || [];
    const allResults = resultsResult.data || [];

    // 计算总体统计数据（基于所有任务）
    const totalPractices = allTasks.length;
    let totalWords = 0;
    const studyDates = new Set();
    let completedTasks = 0;

    // 单词统计数据
    const wordCount = {};

    allTasks.forEach(task => {
      if (task.words && Array.isArray(task.words)) {
        totalWords += task.words.length;
        
        // 统计单词出现次数
        if (includeWordStats) {
          task.words.forEach(word => {
            const wordStr = typeof word === 'string' ? word : (word.word || '');
            if (wordStr) {
              wordCount[wordStr] = (wordCount[wordStr] || 0) + 1;
            }
          });
        }
      }
      if (task.createdAt) {
        const date = new Date(task.createdAt).toDateString();
        studyDates.add(date);
      }
      
      // 检查是否有对应的结果记录
      const hasResult = allResults.some(r => r.taskId === task._id);
      if (hasResult) {
        completedTasks++;
      }
    });

    const studyDays = studyDates.size;
    const completionRate = totalPractices > 0 ? (completedTasks / totalPractices) : 0;

    // 处理最近任务数据（只返回指定数量）
    const recentTasks = allTasks.slice(0, limit).map(task => {
      const result = allResults.find(r => r.taskId === task._id);
      return {
        taskId: task._id,
        words: task.words || [],
        createdAt: task.createdAt,
        completedWords: result ? (result.completedWords || 0) : 0,
        totalWords: task.words ? task.words.length : 0,
        completionRate: result ? (result.completionRate || 0) : 0,
        completed: !!result
      };
    });

    // 生成单词统计数据
    const wordStats = includeWordStats ? 
      Object.entries(wordCount)
        .map(([word, count]) => ({ word, count }))
        .sort((a, b) => b.count - a.count) : [];

    return {
      success: true,
      data: {
        stats: {
          totalPractices,
          totalWords,
          studyDays,
          completionRate
        },
        recentTasks,
        wordStats
      }
    };

  } catch (error) {
    console.error('获取用户统计失败:', error);
    return {
      success: false,
      message: '获取统计数据失败',
      error: error.message
    };
  }
};
