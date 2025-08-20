// cloudfunctions/createDictationTask/index.js
const cloud = require('wx-server-sdk');
const axios = require('axios');
const COS = require('cos-nodejs-sdk-v5');
const config = require('../config.js');

cloud.init({
  env: config.ENV_ID
});

cloud.init({
  env: config.ENV_ID
});

const db = cloud.database();

// 初始化COS
const cos = new COS({
  SecretId: config.COS_CONFIG.SecretId,
  SecretKey: config.COS_CONFIG.SecretKey
});

exports.main = async (event, context) => {
  const { words } = event;
  const wxContext = cloud.getWXContext();
  
  try {
    // 验证输入
    if (!words || !Array.isArray(words) || words.length === 0) {
      return {
        success: false,
        message: '单词列表不能为空'
      };
    }

    // 生成任务ID
    const taskId = `task_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    const audioUrls = [];

    // 并行处理所有单词以提高效率
    console.log(`开始并行生成 ${words.length} 个单词的语音`);
    
    const generatePromises = words.map(async (word, index) => {
      const trimmedWord = word.trim();
      if (!trimmedWord) return null;

      try {
        console.log(`[${index + 1}/${words.length}] 开始生成单词 ${trimmedWord} 的语音`);
        
        // 调用TTS API生成语音
        const audioBuffer = await generateTTS(trimmedWord);
        
        // 上传到COS
        const audioUrl = await uploadToCOS(audioBuffer, taskId, trimmedWord, wxContext.OPENID);
        
        console.log(`[${index + 1}/${words.length}] 单词 ${trimmedWord} 语音生成成功: ${audioUrl}`);
        
        return {
          word: trimmedWord,
          url: audioUrl
        };
      } catch (error) {
        console.error(`[${index + 1}/${words.length}] 生成单词 ${trimmedWord} 的语音失败:`, error);
        return null; // 返回null表示失败，但不中断其他单词的处理
      }
    });

    // 等待所有单词处理完成
    const results = await Promise.all(generatePromises);
    
    // 过滤掉失败的结果
    const successfulResults = results.filter(result => result !== null);
    audioUrls.push(...successfulResults);
    
    console.log(`语音生成完成，成功: ${successfulResults.length}/${words.length}`);

    if (audioUrls.length === 0) {
      return {
        success: false,
        message: '语音生成失败，请重试'
      };
    }

    // 保存任务到数据库
    const taskData = {
      _id: taskId,
      _openid: wxContext.OPENID,
      words: words.filter(w => w.trim()),
      audioUrls,
      status: 'created',
      createdAt: new Date()
    };

    await db.collection('dictation_tasks').add({
      data: taskData
    });

    return {
      success: true,
      data: {
        taskId,
        audioUrls
      },
      message: '任务创建成功'
    };

  } catch (error) {
    console.error('创建听写任务失败:', error);
    return {
      success: false,
      message: '创建任务失败，请重试'
    };
  }
};

// 生成TTS语音
async function generateTTS(text) {
  try {
    console.log(`正在调用TTS API生成语音，文本: ${text}`);
    
    const requestData = {
      model: 'qwen-tts',
      input: {
        text: text,
        voice: 'Chelsie'
      }
    };
    
    console.log('TTS请求数据:', JSON.stringify(requestData, null, 2));

    const response = await axios.post(
      config.TTS_API_URL,
      requestData,
      {
        headers: {
          'Authorization': `Bearer ${config.DASHSCOPE_API_KEY}`,
          'Content-Type': 'application/json'
        }
      }
    );

    console.log('TTS API响应状态:', response.status);
    console.log('TTS API响应数据:', JSON.stringify(response.data, null, 2));

    // 检查同步响应格式（根据您的本地测试结果）
    if (response.data && response.data.output && response.data.output.audio && response.data.output.audio.url) {
      // 同步响应，直接下载音频
      const audioUrl = response.data.output.audio.url;
      console.log('获得音频URL:', audioUrl);
      
      const audioResponse = await axios.get(audioUrl, { responseType: 'arraybuffer' });
      return Buffer.from(audioResponse.data);
    }
    else {
      console.error('TTS API返回格式不正确:', JSON.stringify(response.data, null, 2));
      throw new Error('TTS API返回格式不正确');
    }
  } catch (error) {
    if (error.response) {
      console.error('TTS API错误响应:', error.response.status, JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('TTS生成失败:', error.message);
    }
    throw new Error(`TTS生成失败: ${error.message}`);
  }
}


// 上传到COS
async function uploadToCOS(audioBuffer, taskId, word, userId) {
  return new Promise((resolve, reject) => {
    const fileName = `dictation-audio/${userId}/${taskId}/${word}_${Date.now()}.${config.AUDIO_FORMAT}`;
    
    cos.putObject({
      Bucket: config.COS_CONFIG.Bucket,
      Region: config.COS_CONFIG.Region,
      Key: fileName,
      Body: audioBuffer,
      ContentType: config.AUDIO_CONTENT_TYPE
    }, (err, data) => {
      if (err) {
        console.error('COS上传失败:', err);
        reject(new Error(`COS上传失败: ${err.message}`));
      } else {
        const url = `https://${config.COS_CONFIG.Bucket}.cos.${config.COS_CONFIG.Region}.myqcloud.com/${fileName}`;
        resolve(url);
      }
    });
  });
}