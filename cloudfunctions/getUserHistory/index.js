// cloudfunctions/getUserHistory/index.js
const cloud = require('wx-server-sdk');

cloud.init({
  env: cloud.DYNAMIC_CURRENT_ENV
});

const db = cloud.database();

exports.main = async (event, context) => {
  const wxContext = cloud.getWXContext();
  const openid = wxContext.OPENID;
  const { page = 1, pageSize = 10, type = 'list' } = event;

  try {
    if (type === 'stats') {
      // 返回统计数据和最近任务
      const tasksResult = await db.collection('dictation_tasks')
        .where({
          _openid: openid
        })
        .orderBy('createdAt', 'desc')
        .limit(event.limit || 5)
        .get();

      const resultsResult = await db.collection('dictation_results')
        .where({
          _openid: openid
        })
        .orderBy('createdAt', 'desc')
        .get();

      const tasks = tasksResult.data;
      const results = resultsResult.data;

      // 计算统计数据
      const totalTasks = tasks.length;
      let totalWords = 0;
      const studyDates = new Set();

      tasks.forEach(task => {
        if (task.words && Array.isArray(task.words)) {
          totalWords += task.words.length;
        }
        if (task.createdAt) {
          const date = new Date(task.createdAt).toDateString();
          studyDates.add(date);
        }
      });

      const studyDays = studyDates.size;

      // 处理最近任务
      const recentTasks = tasks.map(task => {
        const result = results.find(r => r.taskId === task._id);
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

      return {
        code: 0,
        message: 'success',
        data: {
          stats: {
            totalTasks,
            totalWords,
            studyDays
          },
          recentTasks
        }
      };
    } else {
      // 返回分页的历史记录列表
      const skip = (page - 1) * pageSize;
      
      const tasksResult = await db.collection('dictation_tasks')
        .where({
          _openid: openid
        })
        .orderBy('createdAt', 'desc')
        .skip(skip)
        .limit(pageSize)
        .get();

      const tasks = tasksResult.data;
      
      // 获取对应的结果数据
      const taskIds = tasks.map(task => task._id);
      const resultsResult = await db.collection('dictation_results')
        .where({
          taskId: db.command.in(taskIds)
        })
        .get();

      const results = resultsResult.data;

      // 合并任务和结果数据
      const historyList = tasks.map(task => {
        const result = results.find(r => r.taskId === task._id);
        return {
          taskId: task._id,
          words: task.words || [],
          createdAt: task.createdAt,
          completedWords: result ? (result.completedWords || 0) : 0,
          totalWords: task.words ? task.words.length : 0,
          completionRate: result ? (result.completionRate || 0) : 0
        };
      });

      return {
        success: true,
        data: {
          tasks: historyList,
          hasMore: tasks.length === pageSize
        }
      };
    }

  } catch (error) {
    console.error('获取用户历史失败:', error);
    return {
      success: false,
      message: '获取历史记录失败',
      error: error.message
    };
  }
};