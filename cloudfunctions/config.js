// 云函数配置文件
// 注意：实际的密钥信息应通过环境变量配置，不要在此文件中直接填写敏感信息

module.exports = {
  // 通义千问TTS API配置
  DASHSCOPE_API_KEY: process.env.DASHSCOPE_API_KEY || 'YOUR_DASHSCOPE_API_KEY',
  TTS_API_URL: 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation',
  
  // 腾讯云COS配置
  COS_CONFIG: {
    SecretId: process.env.COS_SECRET_ID || 'YOUR_COS_SECRET_ID',
    SecretKey: process.env.COS_SECRET_KEY || 'YOUR_COS_SECRET_KEY',
    Bucket: process.env.COS_BUCKET || 'YOUR_COS_BUCKET',
    Region: process.env.COS_REGION || 'YOUR_COS_REGION'
  },
  
  // 云开发环境ID
  ENV_ID: process.env.ENV_ID || 'YOUR_ENV_ID',
  
  // TTS语音配置
  TTS_VOICE: 'Chelsie', // 英语女声
  
  // 音频文件配置
  AUDIO_FORMAT: 'mp3',
  AUDIO_CONTENT_TYPE: 'audio/mpeg'
}