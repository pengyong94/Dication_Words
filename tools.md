数据存储：腾讯云cos
桶名称: YOUR_COS_BUCKET
密钥如下：
SecretId: YOUR_COS_SECRET_ID
SecretKey: YOUR_COS_SECRET_KEY

云开发环境
// 云开发环境ID
cloudEnvId: 'YOUR_CLOUD_ENV_ID'


DASHSCOPE_API_KEY = 'YOUR_DASHSCOPE_API_KEY'

AI图片理解接口服务

curl -X POST https://dashscope.aliyuncs.com/compatible-mode/v1/chat/completions \
-H "Authorization: Bearer $DASHSCOPE_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
  "model": "qwen-vl-plus",
  "messages": [{
      "role": "user",
      "content": [
       {"type": "image_url","image_url": {"url": "https://dashscope.oss-cn-beijing.aliyuncs.com/images/dog_and_girl.jpeg"}},
       {"type": "text","text": "请你仔细检查图片中的是否存在错误,请识别错误的地方并加以说明"}
       ]}]
}'


AI-TTS接口服务

curl -X POST 'https://dashscope.aliyuncs.com/api/v1/services/aigc/multimodal-generation/generation' \
-H "Authorization: Bearer $DASHSCOPE_API_KEY" \
-H 'Content-Type: application/json' \
-d '{
    "model": "qwen-tts",
    "input": {
        "text": "teacher",
        "voice": "Chelsie"
    }
}'