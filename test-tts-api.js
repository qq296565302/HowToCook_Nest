const axios = require('axios');

async function testTTS() {
  try {
    console.log('Testing TTS API...');
    const response = await axios.post(
      'http://localhost:3000/chat/tts',
      {
        messages: [
          { role: 'user', content: '你好' },
          { role: 'assistant', content: '你好，有什么可以帮助你的吗？' },
        ],
      },
      {
        responseType: 'arraybuffer',
        timeout: 30000,
      }
    );
    console.log('Success! Status:', response.status);
    console.log('Content-Type:', response.headers['content-type']);
    console.log('Data length:', response.data.length, 'bytes');
    
    require('fs').writeFileSync('test-output.wav', response.data);
    console.log('Saved to test-output.wav');
  } catch (error) {
    console.log('Full error:', error);
  }
}

testTTS();
