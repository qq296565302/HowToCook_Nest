module.exports = {
  apps: [
    {
      name: 'how-to-cook-nest',                      
      script: 'dist/main.js',
      instances: 1, // 或者 'max' 根据服务器核心数
      autorestart: true,
      watch: false,
      max_memory_restart: '1G',
      env: {
        NODE_ENV: 'production',
      },
    },
  ],
};
